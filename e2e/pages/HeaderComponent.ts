import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class HeaderComponent extends BasePage {
    private readonly desktopNav: Locator;
    private readonly searchInput: Locator;
    private readonly cartLink: Locator;

    constructor(page: Page) {
        super(page);
        this.desktopNav = page.locator('header.d-lg-block nav[aria-label="Navegación principal"]');
        this.searchInput = page
        .locator('header.d-lg-block input[aria-label="Buscar productos"], input[aria-label="Buscar productos"]')
        .first();
        this.cartLink = page.locator('header.d-lg-block a[aria-label="Mi carrito"], a[aria-label="Mi carrito"]').first();
    }

    async clickCategoryLink(label: string): Promise<void> {
        const link = this.desktopNav.getByRole('link', {
            name: new RegExp(String.raw`^\s*${label}\s*$`, 'i'),
        });
        await expect(link).toBeVisible();
        await link.click();
    }

    async search(query: string): Promise<void> {
        await expect(this.searchInput).toBeVisible();
        await this.searchInput.fill(query);
        // AppHeader aplica un debounce de 300 ms antes de consultar el catálogo
        await this.page.waitForTimeout(450);
    }

    async goToCart(): Promise<void> {
        await expect(this.cartLink).toBeVisible();
        await this.cartLink.click();
        await expect(this.page).toHaveURL(/\/carrito$/);
    }
}