/**
 * Product Data Loader
 * Load products from products.json and inject them into the page
 * Usage: Include this script in your HTML files
 */

async function loadProductsFromJSON(siteId) {
    try {
        const response = await fetch('../products.json');
        const data = await response.json();
        
        if (data.sites && data.sites[siteId]) {
            return data.sites[siteId].products;
        }
        console.error(`Site ${siteId} not found in products.json`);
        return [];
    } catch (error) {
        console.error('Error loading products.json:', error);
        return [];
    }
}

/**
 * Alternative: Load all products from JSON
 */
async function loadAllProducts() {
    try {
        const response = await fetch('../products.json');
        const data = await response.json();
        return data.sites;
    } catch (error) {
        console.error('Error loading products.json:', error);
        return {};
    }
}

/**
 * Get products for a specific site
 * @param {string} siteId - 'c1', 'c2', or 'c3'
 */
async function getSiteProducts(siteId) {
    const sites = await loadAllProducts();
    return sites[siteId] || null;
}
