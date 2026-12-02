const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');
const compra = require('../config/compra');
const { step } = require('../utils/logger');

/** Sección "Mis Pedidos" de /mi-cuenta (AccountView.vue + OrderCard.vue). */
class OrdersPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, compra.routes.account);

    this.title = page.getByRole('heading', { name: 'Mis Pedidos' });
    this.orderCards = page.locator('div.card.border.mb-3');
    this.noOrders = page.getByText('Aún no has realizado compras');
  }

  /** Tarjeta del pedido que contiene el producto indicado. */
  orderWith(productName) {
    return this.orderCards.filter({ hasText: productName }).first();
  }

  async expectOrderListed({ productName, cantidad, estado }) {
    await step(`Verificar pedido en "Mis Pedidos": ${cantidad} × ${productName} (${estado})`, async () => {
      await expect(this.title).toBeVisible();
      const card = this.orderWith(productName);
      await expect(card).toBeVisible();
      await expect(card).toContainText(`${cantidad} × ${productName}`);
      await expect(card).toContainText(estado);
      await expect(card.locator('h6')).toContainText(/^PED-\d+$/);
      await expect(card.getByText('Total')).toBeVisible();
    });
  }

  async expectNoOrders() {
    await expect(this.noOrders).toBeVisible();
    await expect(this.orderCards).toHaveCount(0);
  }
}

module.exports = { OrdersPage };
