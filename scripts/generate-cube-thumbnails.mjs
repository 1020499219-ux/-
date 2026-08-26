import { mkdir, readdir, stat } from "node:fs/promises";
import { extname, join, relative } from "node:path";
import sharp from "sharp";

const sourceRoot = join(process.cwd(), "public", "projects");
const outputRoot = join(process.cwd(), "public", "cube-thumbnails");
const supportedExtensions = new Set([".jpg", ".jpeg", ".png"]);

async function collectImages(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const images = [];

  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) images.push(...await collectImages(path));
    else if (supportedExtensions.has(extname(entry.name).toLowerCase())) images.push(path);
  }

  return images;
}

const sourceImages = await collectImages(sourceRoot);
let sourceBytes = 0;
let outputBytes = 0;

for (const sourcePath of sourceImages) {
  const sourceRelativePath = relative(sourceRoot, sourcePath);
  const outputPath = join(
    outputRoot,
    sourceRelativePath.replace(/\.(?:jpe?g|png)$/i, ".webp"),
  );

  await mkdir(join(outputPath, ".."), { recursive: true });
  await sharp(sourcePath)
    .resize({ width: 640, height: 360, fit: "cover", withoutEnlargement: true })
    .webp({ quality: 68, effort: 6, smartSubsample: true })
    .toFile(outputPath);

  sourceBytes += (await stat(sourcePath)).size;
  outputBytes += (await stat(outputPath)).size;
}

const formatMegabytes = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;
const savedPercent = sourceBytes === 0 ? 0 : Math.round((1 - outputBytes / sourceBytes) * 100);

console.log(
  `Generated ${sourceImages.length} cube thumbnails: ${formatMegabytes(sourceBytes)} → ${formatMegabytes(outputBytes)} (${savedPercent}% smaller).`,
);
