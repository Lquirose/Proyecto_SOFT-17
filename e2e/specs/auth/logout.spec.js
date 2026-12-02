const { test } = require('../../fixtures');
const env = require('../../config/environment');

test.describe('Autenticación - Cierre de sesión', () => {
  test('A3 - Cerrar sesión desde /mi-cuenta @positivo', async ({
    loginPage,
    accountPage,
    loggedInUser,
  }) => {
    await accountPage.goto();
    await accountPage.expectShowsUser(loggedInUser);

    await accountPage.logout();
    await loginPage.expectAtPath(env.routes.login);
    await loginPage.expectOnLoginTab();

    // /mi-cuenta ya no es accesible: el guard del router redirige a /login
    await accountPage.goto();
    await loginPage.expectAtPath(env.routes.login);
    await loginPage.expectOnLoginTab();
  });
});
