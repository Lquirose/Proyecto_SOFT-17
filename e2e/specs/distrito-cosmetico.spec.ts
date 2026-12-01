import { test } from '@playwright/test';
import data from '../data/flows.data.json';
import { HeaderComponent } from '../pages/HeaderComponent';
import { CatalogPage } from '../pages/CatalogPage';
import { CartPage } from '../pages/CartPage';

test.describe('Distrito Cosmético - 5 Flujos E2E', () => {
  test('1. [Positivo] Navegar por categoría', async ({ page }) => {
    const header = new HeaderComponent(page);
    const catalog = new CatalogPage(page);

    await header.goto('/');
    await header.clickCategoryLink(data.navigateCategory.categoryName);
    await catalog.expectCategoryHeading(data.navigateCategory.expectedHeading);
  });

  test('2. [Positivo] Buscar un producto', async ({ page }) => {
    const header = new HeaderComponent(page);
    const catalog = new CatalogPage(page);

    await header.goto('/');
    await header.search(data.searchProduct.searchQuery);
    await catalog.expectProductInResults(data.searchProduct.expectedProductName);
  });

  test('3. [Positivo] Agregar al carrito y cambiar cantidad', async ({ page }) => {
    const header = new HeaderComponent(page);
    const catalog = new CatalogPage(page);
    const cart = new CartPage(page);

    await header.goto('/');
    await header.search(data.addAndChangeQuantity.searchQuery);
    const selectedName = await catalog.openProductModal(data.addAndChangeQuantity.expectedProductName);
    await catalog.addSelectedProductToCart();
    await catalog.closeProductModalIfOpen();

    await header.goToCart();
    await cart.expectItemVisible(selectedName);
    await cart.increaseItemQuantity(selectedName, data.addAndChangeQuantity.expectedQuantity);

    // Persistencia tras recargar la página
    await cart.reload();
    await cart.expectItemQuantity(selectedName, data.addAndChangeQuantity.expectedQuantity);
  });

  test('4. [Negativo] Búsqueda sin resultados', async ({ page }) => {
    const header = new HeaderComponent(page);
    const catalog = new CatalogPage(page);

    await header.goto('/');
    await header.search(data.searchNoResults.searchQuery);
    await catalog.expectNoResults(data.searchNoResults.expectedEmptyTitle);
  });

  test('5. [Negativo] Vaciar el carrito', async ({ page }) => {
    const header = new HeaderComponent(page);
    const catalog = new CatalogPage(page);
    const cart = new CartPage(page);

    await header.goto('/');
    await header.search(data.emptyCart.searchQuery);
    const selectedName = await catalog.openProductModal(data.emptyCart.expectedProductName);
    await catalog.addSelectedProductToCart();
    await catalog.closeProductModalIfOpen();

    await header.goToCart();
    await cart.expectItemVisible(selectedName);
    await cart.emptyCart();
    await cart.expectCartEmpty(data.emptyCart.expectedEmptyTitle);

    // Persistencia del estado vacío tras recargar
    await cart.reload();
    await cart.expectCartEmpty(data.emptyCart.expectedEmptyTitle);
  });
});