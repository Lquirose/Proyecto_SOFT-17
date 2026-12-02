const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');
const env = require('../config/environment');
const { step } = require('../utils/logger');

/**
 * /login (LoginView.vue): pestañas "Iniciar Sesión" y "Registrarse".
 * Solo un formulario existe en el DOM a la vez (v-if).
 */
class LoginPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, env.routes.login);

    // --- Localizadores ---
    this.loginTab = page.getByRole('tab', { name: 'Iniciar Sesión' });
    this.registerTab = page.getByRole('tab', { name: 'Registrarse' });
    this.statusBanner = page.locator('.app-status-banner');
    this.form = page.locator('form');

    // Formulario de inicio de sesión
    this.loginCorreo = page.locator('#loginEmail');
    this.loginPassword = page.locator('#loginPassword');
    this.loginSubmit = this.form.getByRole('button', { name: 'Iniciar Sesión' });

    // Formulario de registro (las claves coinciden con "campo" en e2e/data/auth.json)
    this.regFields = {
      nombre: page.locator('#registerName'),
      correo: page.locator('#registerEmail'),
      password: page.locator('#registerPassword'),
      confirmar: page.locator('#registerConfirmation'),
    };
    this.regSubmit = this.form.getByRole('button', { name: 'Crear cuenta' });
  }

  // --- Acciones ---
  async openRegisterTab() {
    await step('Abrir pestaña "Registrarse"', async () => {
      await this.registerTab.click();
      await expect(this.regFields.confirmar).toBeVisible();
    });
  }

  async openLoginTab() {
    await step('Abrir pestaña "Iniciar Sesión"', async () => {
      await this.loginTab.click();
      await expect(this.loginCorreo).toBeVisible();
    });
  }

  /** @param {{nombre:string, correo:string, password:string, confirmar:string}} data */
  async fillRegister(data) {
    await step(`Llenar registro (${data.correo})`, async () => {
      await this.regFields.nombre.fill(data.nombre);
      await this.regFields.correo.fill(data.correo);
      await this.regFields.password.fill(data.password);
      await this.regFields.confirmar.fill(data.confirmar);
    });
  }

  async submitRegister() {
    await step('Enviar formulario de registro', () => this.regSubmit.click());
  }

  /** Registro completo de un usuario válido (lo usan los fixtures). */
  async register(user) {
    await this.openRegisterTab();
    await this.fillRegister({ ...user, confirmar: user.password });
    await this.submitRegister();
  }

  async login(correo, password) {
    await step(`Iniciar sesión como ${correo}`, async () => {
      if (!(await this.loginCorreo.isVisible())) await this.openLoginTab();
      await this.loginCorreo.fill(correo);
      await this.loginPassword.fill(password);
      await this.loginSubmit.click();
    });
  }

  // --- Verificaciones reutilizables ---
  async expectBanner(text) {
    await expect(this.statusBanner).toBeVisible();
    await expect(this.statusBanner).toContainText(text);
  }

  async expectOnLoginTab() {
    await expect(this.loginTab).toHaveAttribute('aria-selected', 'true');
    await expect(this.loginCorreo).toBeVisible();
    await expect(this.regFields.confirmar).toBeHidden();
  }

  async expectOnRegisterTab() {
    await expect(this.registerTab).toHaveAttribute('aria-selected', 'true');
    await expect(this.regFields.confirmar).toBeVisible();
  }

  /** El campo queda marcado como inválido y su mensaje de error es visible. */
  async expectFieldError(campo, mensaje) {
    const field = this.regFields[campo];
    if (!field) throw new Error(`Campo desconocido en los datos de prueba: "${campo}"`);
    await expect(field).toHaveClass(/is-invalid/);
    await expect(this.form.getByText(mensaje, { exact: true })).toBeVisible();
  }
}

module.exports = { LoginPage };
