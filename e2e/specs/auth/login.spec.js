const { test } = require('../../fixtures');
const { resolveEmail } = require('../../utils/dataFactory');
const env = require('../../config/environment');
const authData = require('../../data/auth.json');

test.describe('Autenticación - Inicio de sesión', () => {
  test('A2 - Login exitoso y la sesión persiste al recargar @positivo', async ({
    loginPage,
    accountPage,
    registeredUser,
  }) => {
    await loginPage.login(registeredUser.correo, registeredUser.password);

    // Redirige a inicio
    await loginPage.expectAtPath(env.routes.home);

    // La sesión persiste tras recargar: la ruta protegida sigue accesible con los datos del usuario
    await loginPage.reload();
    await loginPage.expectAtPath(env.routes.home);
    await accountPage.goto();
    await accountPage.reload();
    await accountPage.expectShowsUser(registeredUser);
  });

  // A5 (data-driven): una prueba por cada fila de e2e/data/auth.json -> loginInvalido
  for (const row of authData.loginInvalido) {
    test(`A5 - Login fallido: ${row.caso} @negativo`, async ({ loginPage, registeredUser }) => {
      await loginPage.login(resolveEmail(row.correo, registeredUser), row.password);

      await loginPage.expectBanner(authData.mensajes.loginFallido);
      await loginPage.expectAtPath(env.routes.login);
      await loginPage.expectOnLoginTab();
    });
  }
});
