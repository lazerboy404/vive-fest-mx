/**
 * Optimiza las fotos de public/images/real para web.
 *
 * Redimensiona a 1600px de ancho maximo y recomprime a JPEG calidad 82.
 * Las fotos de Wikimedia vienen a resolucion completa (hasta 6000px) y pesan
 * varios MB; para portadas de revista no hace falta mas de 1600px.
 *
 * Uso: npx tsx scripts/optimize-images.ts
 */

import { readdir, rename, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";

import sharp from "sharp";

const DIR = join(process.cwd(), "public", "images", "real");
const MAX_WIDTH = 1600;
const QUALITY = 82;

async function main() {
  const files = (await readdir(DIR)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
  let savedTotal = 0;

  for (const file of files) {
    const path = join(DIR, file);
    const before = (await stat(path)).size;

    const buffer = await sharp(path)
      .rotate() // respeta la orientacion EXIF
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .jpeg({ quality: QUALITY, mozjpeg: true })
      .toBuffer();

    // Solo escribe si de verdad quedo mas chico.
    // Se escribe a un temporal y luego se renombra: OneDrive bloquea la
    // escritura directa sobre archivos que esta sincronizando.
    if (buffer.length < before) {
      const tmp = `${path}.tmp`;
      await writeFile(tmp, buffer);
      await rename(tmp, path);
      const saved = before - buffer.length;
      savedTotal += saved;
      console.log(
        `  ${file.padEnd(26)} ${Math.round(before / 1024)
          .toString()
          .padStart(5)} KB -> ${Math.round(buffer.length / 1024)
          .toString()
          .padStart(4)} KB`,
      );
    } else {
      console.log(`  ${file.padEnd(26)} ya estaba optima`);
    }
  }

  console.log(`\nAhorro total: ${(savedTotal / 1024 / 1024).toFixed(2)} MB`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
