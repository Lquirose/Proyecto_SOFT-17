const fs = require('fs');
const path = require('path');

const DIR = path.join('e2e', 'reports', 'evidencia');

/**
 * Captura de pantalla para el documento. No hace nada salvo que se ejecute con E2E_EVIDENCIA=1:
 *   E2E_EVIDENCIA=1 npx playwright test e2e/specs/compra
 * Las imágenes quedan en e2e/reports/evidencia/<nombre>.png
 */
async function capturar(page, nombre) {
  if (!process.env.E2E_EVIDENCIA) return;
  fs.mkdirSync(DIR, { recursive: true });
  const archivo = nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  await page.screenshot({ path: path.join(DIR, `${archivo}.png`) });
}

module.exports = { capturar };
