class WarehousePage {

    constructor(page) {
        this.page = page;
        this.categoriesButton = page.locator("//button[normalize-space()='Categories']");
        this.homeGardenCategory = page.locator("//ul[@class='mega-menu-root-list']//a[@id='category-homegarden']");
        this.loungeSubcategory = page.locator("//a[@id='category-homegarden-shopbyroom-lounge']");
    }

    async navigate() {
        await this.page.goto('https://www.thewarehouse.co.nz/', { waitUntil: 'domcontentloaded' });
    }

    async hoverCategories() {
        await this.categoriesButton.hover();
        await this.page.waitForTimeout(10000);
    }

    async hoverHomeGarden() {
        await this.homeGardenCategory.hover();
        await this.page.waitForTimeout(5000);
    }

    async clickLounge() {
        await this.loungeSubcategory.click();
    }

    async navigateToLounge() {
        await this.hoverCategories();
        await this.hoverHomeGarden();
        await this.clickLounge();
    }

    
}

module.exports = { WarehousePage };
