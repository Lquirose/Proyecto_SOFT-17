import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  private readonly cartLines: Locator;
  private readonly emptyState: Locator;
  private readonly emptyCartButton: Locator;
  private readonly confirmEmptyButton: Locator;

    constructor(page: Page) {
        super(page);
        this.cartLines = page.locator('article.cart-line');
        this.emptyState = page.locator('.cart-empty-state');
        this.emptyCartButton = page.getByRole('button', { name: /^vaciar carrito$/i });
        this.confirmEmptyButton = page.getByRole('button', { name: /s[ií], vaciar/i });
    }

    async expectItemVisible(productName: string): Promise<void> {
        const line = this.cartLines.filter({ hasText: new RegExp(productName, 'i') }).first();
        await expect(line).toBeVisible();
    }

    private async clickIncreaseOnce(increaseBtn: Locator): Promise<void> {
        await expect(increaseBtn).toBeEnabled();
        await increaseBtn.click();
    }

    async increaseItemQuantity(productName: string, targetQuantity: number): Promise<void> {
        const line = this.cartLines.filter({ hasText: new RegExp(productName, 'i') }).first();
        await expect(line).toBeVisible();

        const increaseBtn = line.getByRole('button', {
            name: new RegExp(`aumentar cantidad de ${productName}`, 'i'),
        });
        const qtyLabel = line.locator('[aria-label^="Cantidad de "]').first();

        const currentText = (await qtyLabel.textContent())?.trim() || '1';
        const currentQty = Number(currentText) || 1;
        const clicksNeeded = Math.max(0, targetQuantity - currentQty);

        const clickTasks: Promise<void>[] = [];
        for (let i = 0; i < clicksNeeded; i++) {
            clickTasks.push(this.clickIncreaseOnce(increaseBtn));
        }
        await Promise.all(clickTasks);

        await expect(qtyLabel).toHaveText(String(targetQuantity));
    }

    async expectItemQuantity(productName: string, expectedQuantity: number): Promise<void> {
        const line = this.cartLines.filter({ hasText: new RegExp(productName, 'i') }).first();
        await expect(line).toBeVisible();
        const qtyLabel = line.locator(`[aria-label^="Cantidad de "]`).first();
        await expect(qtyLabel).toHaveText(String(expectedQuantity));
    }

    async emptyCart(): Promise<void> {
        await expect(this.emptyCartButton).toBeVisible();
        await this.emptyCartButton.click();
        await expect(this.confirmEmptyButton).toBeVisible();
        await this.confirmEmptyButton.click();
    }

    async expectCartEmpty(expectedTitle: string): Promise<void> {
        await expect(this.emptyState).toBeVisible();
        await expect(this.emptyState.locator('h2')).toContainText(new RegExp(expectedTitle, 'i'));
        await expect(this.cartLines).toHaveCount(0);
    }
}