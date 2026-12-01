import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class CatalogPage extends BasePage {
  private readonly heading: Locator;
  private readonly productCards: Locator;
  private readonly emptyState: Locator;
  private readonly productModal: Locator;
  private readonly addToCartButton: Locator;
  private readonly closeModalButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.locator('main.catalog-page h1, .category-heading h1').first();
    this.productCards = page.locator('article.product-card');
    this.emptyState = page.locator('.product-empty-state');
    this.productModal = page.locator('#productModalTitle');
    this.addToCartButton = page.getByRole('button', { name: /agregar al carrito/i });
    this.closeModalButton = page.locator('.modal').getByRole('button', { name: /cerrar/i }).first();
  }

  async expectCategoryHeading(expectedTitle: string): Promise<void> {
    await expect(this.heading).toBeVisible();
    await expect(this.heading).toContainText(new RegExp(expectedTitle, 'i'));
    await expect(this.productCards.first()).toBeVisible();
  }

  async expectProductInResults(productName: string): Promise<void> {
    const matchingCard = this.productCards
      .filter({ hasText: new RegExp(productName, 'i') })
      .first();
    await expect(matchingCard).toBeVisible();
  }

  async openProductModal(productName: string): Promise<string> {
    const matchingCard = this.productCards
      .filter({ hasText: new RegExp(productName, 'i') })
      .first();
    await expect(matchingCard).toBeVisible();
    const resolvedName = (await matchingCard.locator('.product-name').textContent())?.trim() || productName;
    await matchingCard.click();
    await expect(this.productModal).toBeVisible();
    return resolvedName;
  }

  async addSelectedProductToCart(): Promise<void> {
    await expect(this.addToCartButton).toBeEnabled();
    await this.addToCartButton.click();
    // Espera breve para que se procese la adición al carrito / notificación
    await this.page.waitForTimeout(300);
  }

  async closeProductModalIfOpen(): Promise<void> {
    if (await this.productModal.isVisible()) {
      if ((await this.closeModalButton.count()) > 0) {
        await this.closeModalButton.click();
      } else {
        await this.page.keyboard.press('Escape');
      }
      await expect(this.productModal).toBeHidden();
    }
  }

  async expectNoResults(expectedTitle: string): Promise<void> {
    const visibleEmptyState = this.emptyState
      .filter({ hasText: new RegExp(expectedTitle, 'i') })
      .locator('visible=true')
      .first();
    await expect(visibleEmptyState).toBeVisible();
    await expect(visibleEmptyState.locator('h3')).toContainText(new RegExp(expectedTitle, 'i'));
  }
}

function pageOrToast(page: Page): Locator {
  return page.locator('[role="alert"], .toast, .app-notification').first();
}