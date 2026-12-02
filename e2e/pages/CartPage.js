const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');
const { step } = require('../utils/logger');

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

class CartPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {string} [path='/carrito']
   */
  constructor(page, path = '/carrito') {
    super(page, path);
    this.cartLines = page.locator('article.cart-line');
    this.emptyState = page.locator('.cart-empty-state');
    this.emptyCartButton = page.getByRole('button', { name: /^vaciar carrito$/i });
    this.confirmEmptyButton = page.getByRole('button', { name: /s[ií], vaciar/i });
  }

  /**
   * @param {string} productName
   */
  async expectItemVisible(productName) {
    await step(`Verificar producto visible en el carrito: ${productName}`, async () => {
      const line = this.cartLines.filter({ hasText: new RegExp(escapeRegExp(productName), 'i') }).first();
      await expect(line).toBeVisible();
    });
  }

  /**
   * @param {import('@playwright/test').Locator} increaseBtn
   */
  async _clickIncreaseOnce(increaseBtn) {
    await expect(increaseBtn).toBeEnabled();
    await increaseBtn.click();
  }

  /**
   * @param {string} productName
   * @param {number} targetQuantity
   */
  async increaseItemQuantity(productName, targetQuantity) {
    await step(`Aumentar cantidad de "${productName}" a ${targetQuantity}`, async () => {
      const safeName = escapeRegExp(productName);
      const line = this.cartLines.filter({ hasText: new RegExp(safeName, 'i') }).first();
      await expect(line).toBeVisible();

      const increaseBtn = line.getByRole('button', {
        name: new RegExp(`aumentar cantidad de ${safeName}`, 'i'),
      });
      const qtyLabel = line.locator('[aria-label^="Cantidad de "]').first();

      const currentText = (await qtyLabel.textContent())?.trim() || '1';
      const currentQty = Number(currentText) || 1;
      const clicksNeeded = Math.max(0, targetQuantity - currentQty);

      const clickTasks = [];
      for (let i = 0; i < clicksNeeded; i++) {
        clickTasks.push(this._clickIncreaseOnce(increaseBtn));
      }
      await Promise.all(clickTasks);

      await expect(qtyLabel).toHaveText(String(targetQuantity));
    });
  }

  /**
   * @param {string} productName
   * @param {number} expectedQuantity
   */
  async expectItemQuantity(productName, expectedQuantity) {
    await step(`Verificar cantidad ${expectedQuantity} para "${productName}"`, async () => {
      const line = this.cartLines.filter({ hasText: new RegExp(escapeRegExp(productName), 'i') }).first();
      await expect(line).toBeVisible();
      const qtyLabel = line.locator('[aria-label^="Cantidad de "]').first();
      await expect(qtyLabel).toHaveText(String(expectedQuantity));
    });
  }

  async emptyCart() {
    await step('Vaciar el carrito', async () => {
      await expect(this.emptyCartButton).toBeVisible();
      await this.emptyCartButton.click();
      await expect(this.confirmEmptyButton).toBeVisible();
      await this.confirmEmptyButton.click();
    });
  }

  /**
   * @param {string} expectedTitle
   */
  async expectCartEmpty(expectedTitle) {
    await step(`Verificar carrito vacío con título "${expectedTitle}"`, async () => {
      await expect(this.emptyState).toBeVisible();
      await expect(this.emptyState.locator('h2')).toContainText(new RegExp(escapeRegExp(expectedTitle), 'i'));
      await expect(this.cartLines).toHaveCount(0);
    });
  }
}

module.exports = { CartPage };