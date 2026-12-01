const { test } = require('@playwright/test');

const ts = () => new Date().toISOString();

const logger = {
  info: (msg) => console.log(`[${ts()}] INFO  ${msg}`),
  error: (msg) => console.error(`[${ts()}] ERROR ${msg}`),
};

/**
 * Ejecuta una acción como paso con nombre: queda en consola y en el reporte HTML.
 * Si falla, registra el error con contexto y lo relanza para que la prueba falle.
 * @template T
 * @param {string} title
 * @param {() => Promise<T>} body
 * @returns {Promise<T>}
 */
async function step(title, body) {
  return test.step(title, async () => {
    logger.info(title);
    try {
      return await body();
    } catch (err) {
      logger.error(`Falló "${title}": ${String(err.message).split('\n')[0]}`);
      throw err;
    }
  });
}

module.exports = { logger, step };
