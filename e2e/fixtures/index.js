const base = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { AccountPage } = require('../pages/AccountPage');
const { buildUser } = require('../utils/dataFactory');
const env = require('../config/environment');
const authData = require('../data/auth.json');

/**
 * Fixtures compartidos:
 *  - loginPage / accountPage: page objects listos para usar.
 *  - registeredUser: usuario nuevo creado por la UI; deja la prueba en /login, pestaña "Iniciar Sesión".
 *  - loggedInUser: usuario registrado y con sesión iniciada; deja la prueba en inicio.
 */
const test = base.test.extend({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  accountPage: async ({ page }, use) => use(new AccountPage(page)),

  registeredUser: async ({ loginPage }, use) => {
    const user = buildUser();
    await loginPage.goto();
    await loginPage.register(user);
    await loginPage.expectBanner(authData.mensajes.registroExitoso);
    await use(user);
  },

  loggedInUser: async ({ loginPage, registeredUser }, use) => {
    await loginPage.login(registeredUser.correo, registeredUser.password);
    await loginPage.expectAtPath(env.routes.home);
    await use(registeredUser);
  },
});

module.exports = { test, expect: base.expect };
