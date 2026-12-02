const { expect } = require('@playwright/test');
const { step } = require('../utils/logger');

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Comportamiento común a todas las páginas. */
class BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {string} path
   */
  constructor(page, path) {
    this.page = page;
    this.path = path;
  }

  async goto() {
    await step(`Navegar a ${this.path}`, async () => {
      const response = await this.page.goto(this.path);
      if (response && !response.ok()) {
        throw new Error(`La página ${this.path} respondió con status ${response.status()}`);
      }
    });
  }

  async reload() {
    await step('Recargar la página', async () => {
      await this.page.reload();
    });
  }

  /** Verifica la ruta actual (ignora el query string, p. ej. ?redirect=...). */
  async expectAtPath(path) {
    await expect(this.page).toHaveURL(new RegExp(`^https?://[^/]+${escapeRegExp(path)}(\\?.*)?$`));
  }
}

module.exports = { BasePage };
