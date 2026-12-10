/**
 * Auditoria de responsive, version ligera.
 *
 * Recorre las rutas publicas en 5 anchos clave y detecta:
 *   - desborde horizontal (scroll lateral)
 *   - elementos que se salen del viewport
 *   - blancos tactiles demasiado chicos
 *
 * Optimizacion: cada ruta se carga UNA vez y luego se cambia solo el viewport.
 * El layout es responsive por CSS, asi que no hace falta recargar para que se
 * reacomode. Eso baja de 168 cargas a 8.
 *
 * Uso: npx tsx scripts/audit-responsive.ts
 * Requiere el sitio en http://localhost:3000 y Chrome instalado.
 */

import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import puppeteer from "puppeteer-core";

const BASE = "http://localhost:3000";

const CHROME_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`,
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
];

// Los 5 anchos que de verdad cambian el layout: el telefono mas chico que
// existe, el telefono mas comun, el punto donde entra el layout de escritorio,
// y dos tamanos de escritorio.
const WIDTHS = [
  { w: 320, h: 568, label: "320 telefono chico" },
  { w: 390, h: 844, label: "390 iPhone" },
  { w: 768, h: 1024, label: "768 tablet" },
  { w: 1280, h: 800, label: "1280 laptop" },
  { w: 1920, h: 1080, label: "1920 monitor" },
];

// Una ruta por plantilla distinta: home, radio, categoria, nota, admin, 404.
const ROUTES = [
  "/",
  "/radio",
  "/categoria/festivales",
  "/categoria/coberturas",
  "/nota/vive-latino-logistica-detras-del-festival",
  "/nota/lo-que-nadie-resena-banos-agua-basura-festival",
  "/admin/login",
  "/no-existe",
];

type Finding = {
  route: string;
  width: number;
  device: string;
  kind: string;
  detail: string;
};

const findings: Finding[] = [];

function findChrome(): string {
  for (const p of CHROME_CANDIDATES) {
    if (p && existsSync(p)) return p;
  }
  throw new Error("No encontre Chrome ni Edge instalado.");
}

async function main() {
  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: true,
    // Perfil temporal unico por corrida: si se usa el perfil real, Chrome ya
    // esta abierto y puppeteer no puede tomar el control de esa instancia.
    // El sufijo evita chocar con un Chrome colgado de una corrida anterior.
    userDataDir: join(tmpdir(), `vivefest-audit-${Date.now()}`),
    args: [
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-extensions",
    ],
  });

  const page = await browser.newPage();
  // Las imagenes no importan para medir layout y son lo mas pesado.
  await page.setRequestInterception(true);
  page.on("request", (req) => {
    const type = req.resourceType();
    if (type === "image" || type === "font" || type === "media") {
      req.abort().catch(() => {});
    } else {
      req.continue().catch(() => {});
    }
  });

  let checks = 0;

  for (const route of ROUTES) {
    // Ancho inicial solo para poder navegar.
    await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });

    let status = 0;
    try {
      const resp = await page.goto(`${BASE}${route}`, {
        waitUntil: "domcontentloaded",
        timeout: 30000,
      });
      status = resp?.status() ?? 0;
    } catch {
      findings.push({
        route,
        width: 0,
        device: "-",
        kind: "ERROR_CARGA",
        detail: "la pagina no cargo",
      });
      continue;
    }

    const expect404 = route === "/no-existe";
    if (expect404 && status !== 404) {
      findings.push({
        route,
        width: 0,
        device: "-",
        kind: "STATUS",
        detail: `esperaba 404, obtuve ${status}`,
      });
    } else if (!expect404 && status !== 200) {
      findings.push({
        route,
        width: 0,
        device: "-",
        kind: "STATUS",
        detail: `esperaba 200, obtuve ${status}`,
      });
    }

    for (const { w, h, label } of WIDTHS) {
      await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
      // Un frame para que el CSS reacomode.
      await new Promise((r) => setTimeout(r, 120));

      checks++;

      const result = await page.evaluate(() => {
        const docW = document.documentElement.clientWidth;
        const scrollW = document.documentElement.scrollWidth;

        const out: {
          tag: string;
          cls: string;
          left: number;
          right: number;
          w: number;
          text: string;
        }[] = [];

        document.querySelectorAll("*").forEach((node) => {
          const el = node as HTMLElement;
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) return;
          if (r.right <= docW + 1 && r.left >= -1) return;

          const cs = getComputedStyle(el);
          if (cs.position === "fixed") return;
          if (el.getAttribute("aria-hidden") === "true") return;
          // Blobs decorativos: recortados por el contenedor, no dan scroll.
          if (cs.pointerEvents === "none" && cs.filter.includes("blur")) return;

          out.push({
            tag: el.tagName.toLowerCase(),
            cls: typeof el.className === "string" ? el.className.slice(0, 60) : "",
            left: Math.round(r.left),
            right: Math.round(r.right),
            w: Math.round(r.width),
            text: (el.textContent || "").trim().slice(0, 30),
          });
        });

        const smallTargets: string[] = [];
        document
          .querySelectorAll("button, a[href], input, select, textarea")
          .forEach((node) => {
            const el = node as HTMLElement;
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) return;
            const cs = getComputedStyle(el);
            if (cs.visibility === "hidden" || cs.display === "none") return;

            // "Saltar al contenido" es 1x1 a proposito: aparece solo al tabular.
            if (r.width <= 2 && r.height <= 2) return;

            // Los enlaces de texto dentro de un parrafo o lista no son botones:
            // el dedo apunta al texto, no a la caja. Solo se revisan controles
            // de verdad (botones, inputs, iconos sueltos).
            const isInlineText =
              el.tagName === "A" &&
              cs.display.startsWith("inline") &&
              (el.textContent || "").trim().length > 0;

            // Un control real necesita al menos 24px en su lado mas corto.
            const minSide = Math.min(r.width, r.height);
            if (minSide < 24 && !isInlineText) {
              smallTargets.push(
                `${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 20)}" ${Math.round(r.width)}x${Math.round(r.height)}`,
              );
            }
          });

        return {
          docW,
          scrollW,
          overflowX: scrollW - docW,
          offenders: out.slice(0, 4),
          smallTargets: smallTargets.slice(0, 4),
        };
      });

      if (result.overflowX > 1) {
        findings.push({
          route,
          width: w,
          device: label,
          kind: "DESBORDE_HORIZONTAL",
          detail: `scrollWidth ${result.scrollW} vs viewport ${result.docW} (+${result.overflowX}px)`,
        });
      }

      for (const o of result.offenders) {
        findings.push({
          route,
          width: w,
          device: label,
          kind: "ELEMENTO_FUERA",
          detail: `<${o.tag}> ${o.left}..${o.right} "${o.text}" ${o.cls}`,
        });
      }

      for (const t of result.smallTargets) {
        findings.push({
          route,
          width: w,
          device: label,
          kind: "BLANCO_TACTIL",
          detail: t,
        });
      }
    }
  }

  await browser.close();

  console.log(`\nRevisiones: ${checks} (${ROUTES.length} rutas x ${WIDTHS.length} anchos)\n`);

  const byKind = new Map<string, Finding[]>();
  for (const f of findings) {
    if (!byKind.has(f.kind)) byKind.set(f.kind, []);
    byKind.get(f.kind)!.push(f);
  }

  if (findings.length === 0) {
    console.log("Sin hallazgos. Todo dentro del viewport en los 5 anchos.");
  } else {
    for (const [kind, list] of byKind) {
      console.log(`\n=== ${kind} (${list.length}) ===`);
      for (const f of list) {
        console.log(`  ${f.route} @ ${f.width}px (${f.device}): ${f.detail}`);
      }
      
    }
  }

  console.log(`\nTOTAL HALLAZGOS: ${findings.length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
