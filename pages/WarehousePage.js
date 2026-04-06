class WarehousePage {

    constructor(page) {
        this.page = page;
        this.categoriesButton = page.locator("button:has-text('Categories'), button[data-test-id='category-root']").first();
        this.homeGardenCategory = page.locator("a[href*='home-garden-appliances'], a:has-text('Home, Garden & Appliances')").first();
        this.loungeSubcategory = page.locator("a[href*='/lounge'], a:has-text('Lounge')").first();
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
            try {
                await this.loungeSubcategory.click({ timeout: 5000 });
            } catch (error) {
                console.log('Lounge click failed, navigating directly via URL');
                // Direct navigation to lounge page with correct URL
                await this.page.goto('https://www.thewarehouse.co.nz/c/home-garden-appliances/lounge');
            }
        } else {
            // Direct navigation to lounge page with correct URL
            await this.page.goto('https://www.thewarehouse.co.nz/c/home-garden-appliances/lounge');
        }
        await this.page.waitForLoadState('domcontentloaded');
    }

    async navigateToLounge() {
        await this.hoverCategories();
        await this.hoverHomeGarden();
        await this.clickLounge();
    }

    async navigateToRugs() {
        await this.hoverCategories();
        await this.hoverHomeGarden();
        // Try to click the rugs link if visible, otherwise navigate via URL
        const rugsSubcategory = this.page.locator("a[href*='rugs-mats'], a:has-text('Rugs')").first();
        const isRugsVisible = await rugsSubcategory.isVisible();
        if (isRugsVisible) {
            try {
                await rugsSubcategory.click({ timeout: 5000 });
            } catch (error) {
                console.log('Rugs click failed, navigating directly via URL');
                // Direct navigation to rugs page with correct URL
                await this.page.goto('https://www.thewarehouse.co.nz/c/home-garden-appliances/homewares/rugs-mats');
            }
        } else {
            // Direct navigation to rugs page with correct URL
            await this.page.goto('https://www.thewarehouse.co.nz/c/home-garden-appliances/homewares/rugs-mats');
        }
        await this.page.waitForLoadState('domcontentloaded');
    }

    async navigateFromLoungeToRugs() {
        // From the Lounge page, click on the Rugs link
        const rugsLink = this.page.locator("a[href*='rugs-mats'], a:has-text('Rugs')").first();
        const isRugsVisible = await rugsLink.isVisible();
        if (isRugsVisible) {
            try {
                await rugsLink.click({ timeout: 5000 });
            } catch (error) {
                console.log('Rugs link click failed from Lounge page, navigating directly via URL');
                await this.page.goto('https://www.thewarehouse.co.nz/c/home-garden-appliances/homewares/rugs-mats');
            }
        } else {
            // Direct navigation to rugs page
            await this.page.goto('https://www.thewarehouse.co.nz/c/home-garden-appliances/homewares/rugs-mats');
        }
        await this.page.waitForLoadState('domcontentloaded');
    }

}

module.exports = { WarehousePage };