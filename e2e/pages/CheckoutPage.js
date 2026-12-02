const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');
const compra = require('../config/compra');
const { step } = require('../utils/logger');

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** /carrito (CartView.vue): resumen del pedido, datos de entrega y confirmación de compra. */
class CheckoutPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, compra.routes.cart);

    // --- Localizadores ---
    this.cartLines = page.locator('article.cart-line');
    this.emptyState = page.locator('.cart-empty-state');
    this.phone = page.locator('#checkoutPhone');
    this.address = page.locator('#checkoutAddress');
    this.finalizeButton = page.getByRole('button', { name: /finalizar compra/i });
    this.errorBanner = page.locator('.app-status-banner--danger');
    this.toasts = page.locator('.app-toast');
    this.confirmTitle = page.locator('#confirmationTitle');
    this.confirmButton = page.getByRole('button', { name: 'Confirmar pedido' });
  }

  // --- Acciones ---
  async fillDelivery({ telefono, direccion }) {
    await step(`Llenar datos de entrega (teléfono: "${telefono}", dirección: "${direccion}")`, async () => {
      await expect(this.phone).toBeVisible();
      await this.phone.fill(telefono);
      await this.address.fill(direccion);
    });
  }

  async finalize() {
    await step('Pulsar "Finalizar compra"', () => this.finalizeButton.click());
  }

  async confirmOrder() {
    await step('Confirmar el pedido en el diálogo', async () => {
      await expect(this.confirmTitle).toHaveText('Confirmar compra');
      await this.confirmButton.click();
    });
  }

  // --- Verificaciones ---
  async expectItemVisible(productName) {
    await step(`Verificar producto en el carrito: ${productName}`, async () => {
      const line = this.cartLines.filter({ hasText: new RegExp(escapeRegExp(productName), 'i') }).first();
      await expect(line).toBeVisible();
    });
  }

  async expectDeliveryFieldsVisible() {
    await expect(this.phone).toBeVisible();
    await expect(this.address).toBeVisible();
  }

  async expectDeliveryFieldsHidden() {
    await expect(this.phone).toBeHidden();
    await expect(this.address).toBeHidden();
  }

  async expectConfirmDialogVisible() {
    await expect(this.confirmTitle).toBeVisible();
    await expect(this.confirmTitle).toHaveText('Confirmar compra');
  }

  async expectNoConfirmDialog() {
    await expect(this.confirmTitle).toBeHidden();
  }

  async expectToast(message) {
    await step(`Verificar notificación: "${message}"`, async () => {
      await expect(this.toasts.filter({ hasText: message }).first()).toBeVisible();
    });
  }

  async expectErrorBanner(message) {
    await step(`Verificar mensaje de error: "${message}"`, async () => {
      await expect(this.errorBanner).toBeVisible();
      await expect(this.errorBanner).toContainText(message);
    });
  }

  async expectCartEmpty(expectedTitle) {
    await step(`Verificar carrito vacío: "${expectedTitle}"`, async () => {
      await expect(this.emptyState).toBeVisible();
      await expect(this.emptyState.locator('h2')).toContainText(expectedTitle);
      await expect(this.cartLines).toHaveCount(0);
    });
  }
}

module.exports = { CheckoutPage };
