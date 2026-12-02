const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');
const { step } = require('../utils/logger');

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

class HeaderComponent extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {string} [path='/']
   */
  constructor(page, path = '/') {
    super(page, path);
    this.desktopNav = page.locator('header.d-lg-block nav[aria-label="Navegación principal"]');
    this.searchInput = page
      .locator('header.d-lg-block input[aria-label="Buscar productos"], input[aria-label="Buscar productos"]')
      .first();
    this.cartLink = page.locator('header.d-lg-block a[aria-label="Mi carrito"], a[aria-label="Mi carrito"]').first();
  }

  /**
   * @param {string} label
   */
  async clickCategoryLink(label) {
    await step(`Hacer clic en la categoría "${label}"`, async () => {
      const link = this.desktopNav.getByRole('link', {
        name: new RegExp(String.raw`^\s*${escapeRegExp(label)}\s*$`, 'i'),
      });
      await expect(link).toBeVisible();
      await link.click();
    });
  }

  /**
   * @param {string} query
   */
  async search(query) {
    await step(`Buscar producto "${query}"`, async () => {
      await expect(this.searchInput).toBeVisible();
      await this.searchInput.fill(query);
      // AppHeader aplica un debounce de 300 ms antes de consultar el catálogo
      await this.page.waitForTimeout(450);
    });
  }

  async goToCart() {
    await step('Ir al carrito desde el encabezado', async () => {
      await expect(this.cartLink).toBeVisible();
      await this.cartLink.click();
      await expect(this.page).toHaveURL(/\/carrito$/);
    });
  }
}

module.exports = { HeaderComponent };