const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');
const compra = require('../config/compra');
const { step } = require('../utils/logger');

/** /admin (AdminView.vue): ruta protegida (requiresAdmin). Pestaña "Productos" y formulario de producto. */
class AdminPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page, compra.routes.admin);

    // --- Localizadores ---
    this.heading = page.getByRole('heading', { name: 'Panel de Administrador' });
    this.productsTab = page.getByRole('tab', { name: 'Productos' });
    this.newProductButton = page.getByRole('button', { name: 'Nuevo Producto' });
    this.productRows = page.locator('table tbody tr');
    this.alert = page.locator('.alert-danger');

    // Formulario de producto (ProductFormModal.vue)
    this.formTitle = page.locator('#productFormTitle');
    this.fields = {
      nombre: page.locator('#adminProductName'),
      categoria: page.locator('#adminProductCategory'),
      precio: page.locator('#adminProductPrice'),
      stock: page.locator('#adminProductStock'),
      descripcion: page.locator('#adminProductDescription'),
    };
    this.saveButton = page.getByRole('button', { name: 'Guardar', exact: true });
  }

  // --- Acciones ---
  async openNewProductForm() {
    await step('Abrir el formulario "Nuevo Producto"', async () => {
      await expect(this.productsTab).toHaveClass(/active/);
      await this.newProductButton.click();
      await expect(this.formTitle).toHaveText('Nuevo Producto');
    });
  }

  /** @param {{nombre:string, categoria:string, precio:string, stock:string, descripcion:string}} product */
  async fillProductForm(product) {
    await step(`Llenar formulario de producto "${product.nombre}"`, async () => {
      await this.fields.nombre.fill(product.nombre);
      await this.fields.categoria.selectOption(product.categoria);
      await this.fields.precio.fill(product.precio);
      await this.fields.stock.fill(product.stock);
      await this.fields.descripcion.fill(product.descripcion);
    });
  }

  async saveProduct() {
    await step('Guardar producto', () => this.saveButton.click());
  }

  // --- Verificaciones ---
  async expectLoaded() {
    await expect(this.heading).toBeVisible();
    await expect(this.productRows.first()).toBeVisible();
  }

  rowOf(productName) {
    return this.productRows.filter({ hasText: productName }).first();
  }

  async expectProductRow({ nombre, categoria, stock }) {
    await step(`Verificar fila del producto "${nombre}" en la tabla`, async () => {
      const row = this.rowOf(nombre);
      await expect(row).toBeVisible();
      await row.scrollIntoViewIfNeeded();
      await expect(row.locator('td').nth(1)).toHaveText(categoria);
      await expect(row.locator('td').nth(3)).toHaveText(String(stock));
      await expect(row.getByRole('button', { name: 'Editar' })).toBeVisible();
    });
  }

  async expectFormClosed() {
    await expect(this.formTitle).toBeHidden();
  }
}

module.exports = { AdminPage };
