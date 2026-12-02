const { test, expect } = require('../../fixtures');
const { buildUser, resolveEmail } = require('../../utils/dataFactory');
const authData = require('../../data/auth.json');

test.describe('Autenticación - Registro', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.openRegisterTab();
  });

  test('A1 - Registro exitoso con datos válidos @positivo', async ({ loginPage }) => {
    const user = buildUser();

    await loginPage.fillRegister({ ...user, confirmar: user.password });
    await loginPage.submitRegister();

    await loginPage.expectBanner(authData.mensajes.registroExitoso);
    await loginPage.expectOnLoginTab();
  });

  // A4 (data-driven): una prueba por cada fila de e2e/data/auth.json -> registroInvalido
  for (const row of authData.registroInvalido) {
    test(`A4 - Registro inválido: ${row.caso} @negativo`, async ({ loginPage, page }) => {
      let registerRequests = 0;
      page.on('request', (req) => {
        if (req.url().includes('/api/auth/register')) registerRequests++;
      });

      await loginPage.fillRegister({
        nombre: row.nombre,
        correo: resolveEmail(row.correo),
        password: row.password,
        confirmar: row.confirmar,
      });
      await loginPage.submitRegister();

      // Se muestra el error del campo...
      await loginPage.expectFieldError(row.campo, row.error);
      // ...y el formulario no se envió: sigue en "Registrarse", sin banner ni petición al backend
      await loginPage.expectOnRegisterTab();
      await expect(loginPage.statusBanner).toBeHidden();
      expect(registerRequests, 'no debe llamar a /api/auth/register').toBe(0);
    });
  }
});
