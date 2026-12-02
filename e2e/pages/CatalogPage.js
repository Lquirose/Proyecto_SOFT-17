const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');
const { step } = require('../utils/logger');

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

class CatalogPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {string} [path='/']
   */
  constructor(page, path = '/') {
    super(page, path);
    this.heading = page.locator('main.catalog-page h1, .category-heading h1').first();
    this.productCards = page.locator('article.product-card');
    this.emptyState = page.locator('.product-empty-state');
    this.productModal = page.locator('#productModalTitle');
    this.addToCartButton = page.getByRole('button', { name: /agregar al carrito/i });
    this.closeModalButton = page.locator('.modal').getByRole('button', { name: /cerrar/i }).first();
  }

  /**
   * @param {string} expectedTitle
   */
  async expectCategoryHeading(expectedTitle) {
    await step(`Verificar encabezado de categoría "${expectedTitle}"`, async () => {
      await expect(this.heading).toBeVisible();
      await expect(this.heading).toContainText(new RegExp(escapeRegExp(expectedTitle), 'i'));
      await expect(this.productCards.first()).toBeVisible();
    });
  }

  /**
   * @param {string} productName
   */
  async expectProductInResults(productName) {
    await step(`Verificar producto en resultados: "${productName}"`, async () => {
      const matchingCard = this.productCards
        .filter({ hasText: new RegExp(escapeRegExp(productName), 'i') })
        .first();
      await expect(matchingCard).toBeVisible();
    });
  }

  /**
   * @param {string} productName
   * @returns {Promise<string>}
   */
  async openProductModal(productName) {
    return step(`Abrir modal del producto "${productName}"`, async () => {
      const matchingCard = this.productCards
        .filter({ hasText: new RegExp(escapeRegExp(productName), 'i') })
        .first();
      await expect(matchingCard).toBeVisible();
      const resolvedName = (await matchingCard.locator('.product-name').textContent())?.trim() || productName;
      await matchingCard.click();
      await expect(this.productModal).toBeVisible();
      return resolvedName;
    });
  }

  async addSelectedProductToCart() {
    await step('Agregar producto seleccionado al carrito', async () => {
      await expect(this.addToCartButton).toBeEnabled();
      await this.addToCartButton.click();
      // Espera breve para que se procese la adición al carrito / notificación
      await this.page.waitForTimeout(300);
    });
  }

  async closeProductModalIfOpen() {
    await step('Cerrar modal de producto si está abierto', async () => {
      if (await this.productModal.isVisible()) {
        if ((await this.closeModalButton.count()) > 0) {
          await this.closeModalButton.click();
        } else {
          await this.page.keyboard.press('Escape');
        }
        await expect(this.productModal).toBeHidden();
      }
    });
  }

  /**
   * @param {string} expectedTitle
   */
  async expectNoResults(expectedTitle) {
    await step(`Verificar estado sin resultados: "${expectedTitle}"`, async () => {
      const visibleEmptyState = this.emptyState
        .filter({ hasText: new RegExp(escapeRegExp(expectedTitle), 'i') })
        .locator('visible=true')
        .first();
      await expect(visibleEmptyState).toBeVisible();
      await expect(visibleEmptyState.locator('h3')).toContainText(new RegExp(escapeRegExp(expectedTitle), 'i'));
    });
  }
}

module.exports = { CatalogPage };