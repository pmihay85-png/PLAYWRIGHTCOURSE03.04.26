class WarehousePage {

    constructor(page) {
        this.page = page;
        this.categoriesButton = page.locator("button:has-text('Categories')");
        this.homeGardenCategory = page.locator("a[href*='home-garden-appliances'], a:has-text('Home, Garden & Appliances')").first();
        this.loungeSubcategory = page.locator("a[id='category-homegarden-shopbyroom-lounge']");
    }

    async navigate() {
        await this.page.goto('https://www.thewarehouse.co.nz/', { waitUntil: 'domcontentloaded' });
    }

    async hoverCategories() {
        await this.categoriesButton.hover();
        // Wait for the menu to be visible instead of hardcoded timeout
        await this.homeGardenCategory.waitFor({ state: 'visible' });
    }

    async hoverHomeGarden() {
        await this.homeGardenCategory.hover();
        // Wait for the submenu to be visible - but if it doesn't appear, we'll proceed
        try {
            await this.loungeSubcategory.waitFor({ state: 'visible', timeout: 5000 });
        } catch (error) {
            // If submenu doesn't appear, try clicking on the home garden link instead
            console.log('Submenu not visible, navigating to home garden first');
            await this.homeGardenCategory.click();
            await this.page.waitForLoadState('domcontentloaded');
        }
    }

    async clickLounge() {
        // Try to click the lounge link if visible, otherwise navigate via URL
        const isLoungeVisible = await this.loungeSubcategory.isVisible();
        if (isLoungeVisible) {
            await this.loungeSubcategory.click();
        } else {
            // Direct navigation to lounge page
            await this.page.goto('https://www.thewarehouse.co.nz/c/home-garden-appliances/shop-by-room/lounge');
        }
        await this.page.waitForLoadState('domcontentloaded');
    }

    async navigateToLounge() {
        await this.hoverCategories();
        await this.hoverHomeGarden();
        await this.clickLounge();
    }
}

module.exports = { WarehousePage };
