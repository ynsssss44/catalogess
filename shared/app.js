/**
 * CatalogManager
 * A shared class to manage product loading, filtering, and state for the catalog templates.
 */
class CatalogManager {
    constructor(siteId, options = {}) {
        this.siteId = siteId;
        this.products = [];
        this.filtered = [];
        this.allCategoryName = options.allCategoryName || 'الكل'; // Default to 'All' in Arabic
        this.currentCategory = this.allCategoryName;
        this.searchQuery = '';

        // Options for callbacks
        this.onRender = options.onRender || (() => { });
        this.onCategoriesRender = options.onCategoriesRender || (() => { });
        this.onStateChange = options.onStateChange || (() => { });
    }

    async init() {
        // Priority 1: Local products.json (standardized per site)
        try {
            const response = await fetch('products.json');
            if (response.ok) {
                const data = await response.json();
                if (data.products) {
                    this.products = data.products;
                } else if (Array.isArray(data)) {
                    this.products = data;
                } else if (data.sites && data.sites[this.siteId]) {
                    this.products = data.sites[this.siteId].products;
                }
            } else {
                throw new Error('Local products.json not found');
            }
        } catch (e) {
            // Fallback: Try global loader if available
            if (typeof window.loadProductsFromJSON === 'function') {
                this.products = await window.loadProductsFromJSON(this.siteId);
            } else {
                // Final Fallback: Master products.json
                console.warn('Falling back to ../products.json', e);
                try {
                    const response = await fetch('../products.json');
                    const data = await response.json();
                    this.products = data.sites[this.siteId]?.products || [];
                } catch (err) {
                    console.error('Failed to load products', err);
                    this.products = [];
                }
            }
        }

        // Initial Filter
        this.filter();

        // Initial Renders
        this.onCategoriesRender(this.getCategories(), this.currentCategory);
        this.onRender(this.filtered);
    }

    getCategories() {
        // Extract unique categories
        const cats = new Set(this.products.map(p => p.category));
        return [this.allCategoryName, ...cats];
    }

    setCategory(category) {
        this.currentCategory = category;
        this.filter();
    }

    setSearch(query) {
        this.searchQuery = query;
        this.filter();
    }

    filter() {
        this.filtered = this.products.filter(p => {
            const matchCat = this.currentCategory === this.allCategoryName || p.category === this.currentCategory;
            const term = this.searchQuery.toLowerCase();
            const matchSearch = (p.name && p.name.toLowerCase().includes(term)) ||
                (p.description && p.description.toLowerCase().includes(term));
            return matchCat && matchSearch;
        });

        this.onStateChange({
            category: this.currentCategory,
            search: this.searchQuery,
            count: this.filtered.length
        });

        this.onRender(this.filtered);
    }

    getProduct(id) {
        return this.products.find(p => p.id == id);
    }

    formatPrice(product) {
        const currency = product.currency && product.currency !== '$' ? product.currency : 'د.م';
        const price = typeof product.price === 'number' ? product.price.toFixed(2) : product.price;
        return `${price} ${currency}`;
    }
}

// Ensure it's available globally or as a module
window.CatalogManager = CatalogManager;
