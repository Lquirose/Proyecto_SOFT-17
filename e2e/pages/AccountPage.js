const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');
const env = require('../config/environment');
const { step } = require('../utils/logger');

/** /mi-cuenta (AccountView.vue): ruta protegida (requiresAuth). */
class AccountPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, env.routes.account);

    // --- Localizadores ---
    this.greeting = page.getByRole('heading', { name: /Hola,/ });
    this.personalInfo = page.locator('.card-body').filter({ hasText: 'Información Personal' });
    this.logoutButton = page.getByRole('button', { name: 'Cerrar Sesión' });
  }

  async logout() {
    await step('Cerrar sesión', () => this.logoutButton.click());
  }

  /** Verifica que la página muestre los datos del usuario (persistencia en el flujo). */
  async expectShowsUser(user) {
    await this.expectAtPath(env.routes.account);
    await expect(this.greeting).toContainText(user.nombre.split(' ')[0]);
    await expect(this.personalInfo).toContainText(user.nombre);
    await expect(this.personalInfo).toContainText(user.correo);
    await expect(this.logoutButton).toBeVisible();
  }
}

module.exports = { AccountPage };
