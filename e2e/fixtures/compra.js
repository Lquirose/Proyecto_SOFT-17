const base = require('@playwright/test');
const { CheckoutPage } = require('../pages/CheckoutPage');
const { OrdersPage } = require('../pages/OrdersPage');
const { AdminPage } = require('../pages/AdminPage');
const { buildUser } = require('../utils/dataFactory');
const { api } = require('../utils/apiClient');
const compra = require('../config/compra');
const data = require('../data/compra.json');

/** Guarda la sesión en localStorage antes de que cargue cualquier página (igual que hace el frontend al iniciar sesión). */
async function injectSession(context, { user, token }) {
  await context.addInitScript(
    ([key, value]) => window.localStorage.setItem(key, value),
    [compra.sessionKey, JSON.stringify({ user, token })],
  );
}

/**
 * Fixtures de la parte C. Preparan el estado por API, así estas pruebas no dependen
 * de las páginas de autenticación ni de catálogo de otros módulos.
 *  - customer:        cliente nuevo creado por API (con token).
 *  - customerSession: customer con la sesión ya iniciada en el navegador.
 *  - adminSession:    administrador del seed con la sesión ya iniciada en el navegador.
 *  - guestCart:       carrito de invitado con 1 producto (sin sesión).
 *  - productCleanup:  lista de productos creados por la prueba; se eliminan al terminar.
 */
const test = base.test.extend({
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  ordersPage: async ({ page }, use) => use(new OrdersPage(page)),
  adminPage: async ({ page }, use) => use(new AdminPage(page)),

  customer: async ({}, use) => {
    const user = buildUser();
    const { user: created, token } = await api.registerCustomer(user);
    await use({ ...user, id: created.id, token, session: { user: created, token } });
  },

  customerSession: async ({ context, customer }, use) => {
    await injectSession(context, customer.session);
    await use(customer);
  },

  adminSession: async ({ context }, use) => {
    const session = await api.login(compra.admin.correo, compra.admin.password);
    await injectSession(context, session);
    await use(session);
  },

  guestCart: async ({ context }, use) => {
    const item = [{ id: data.productoCompra.id, cantidad: 1 }];
    await context.addInitScript(
      ([key, value]) => window.localStorage.setItem(key, value),
      [compra.guestCartKey, JSON.stringify(item)],
    );
    await use(data.productoCompra);
  },

  productCleanup: async ({}, use) => {
    const created = [];
    await use(created);
    if (!created.length) return;
    const admin = await api.login(compra.admin.correo, compra.admin.password);
    for (const name of created) {
      for (const product of await api.findProductsByName(name)) {
        await api.deleteProduct(admin.token, product._id);
      }
    }
  },
});

module.exports = { test, expect: base.expect };
