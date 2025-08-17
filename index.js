const express = require('express');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const app = express();
const PORT = process.env.PORT || 3000;

// ---- Prototype config (no request body) ----
const fullName = process.env.CERT_FULL_NAME || 'Jane Deer';

// Paths
const TEMPLATE_PATH = path.join(__dirname, 'assets', 'certificate-template.webp');
const OUTPUT_DIR = path.join(__dirname, 'output');

// Ensure output dir exists
if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });

// Simple filename sanitizer
function toSafeFile(name) {
  return name.replace(/[^\w.-]+/g, '_');
}

// Create an SVG overlay with the name text
function makeNameSvg(text, opts = {}) {
  const {
    width = 1200,         // width of SVG canvas (adjust to template)
    height = 630,         // height of SVG canvas (adjust to template)
    fontSize = 64,        // text size
    fontFamily = 'Arial', // or any system font installed
    fill = '#111111',     // text color
    y = 400,              // y position of the baseline
  } = opts;

  // Center text horizontally using text-anchor="middle"
  return Buffer.from(
    `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <style>
        .name { font: ${fontSize}px ${fontFamily}; fill: ${fill}; }
      </style>
      <text x="${width / 2}" y="${y}" text-anchor="middle" class="name">${escapeHtml(text)}</text>
    </svg>`
  );
}

// Basic HTML escaper for safety
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Core generator (no body params; uses fullName variable)
async function generateCertificate() {
  // 1) Probe template dimensions
  const tpl = sharp(TEMPLATE_PATH);
  const meta = await tpl.metadata();
  const W = meta.width ?? 1200;
  const H = meta.height ?? 630;

  // 2) Pick text sizing/position relative to template size
  const fontSize = Math.round(W * 0.05);      // ~5% of width
  const y = Math.round(H * 0.60);             // 60% down the canvas

  const svgOverlay = makeNameSvg(fullName, {
    width: W,
    height: H,
    fontSize,
    y,
    fontFamily: 'Arial',
    fill: '#1b1b1b',
  });

  const outName = `certificate-${toSafeFile(fullName)}.webp`;
  const outPath = path.join(OUTPUT_DIR, outName);

  // 3) Compose with matching dimensions
  await sharp(TEMPLATE_PATH)
    .composite([{ input: svgOverlay, left: 0, top: 0 }])
    .webp({ quality: 95 })
    .toFile(outPath);

  return { filename: outName, path: outPath };
}

// --- Routes ---

// Requirements for now: POST /generate with no body
app.post('/generate', async (req, res) => {
  try {
    // In this prototype, `fullName` is a variable above (no body params).
    const result = await generateCertificate();
    res.status(201).json({
      ok: true,
      message: 'Certificate generated.',
      file: result.filename,
      savedAt: result.path,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: 'Failed to generate certificate.' });
  }
});

app.listen(PORT, () => {
  console.log(`Certificate prototype running at http://localhost:${PORT}`);
  console.log(`Using fullName="${fullName}"`);
});
