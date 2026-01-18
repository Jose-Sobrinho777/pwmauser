/**
 * Product Filters - Mauser Website
 * Handles product filtering and sorting
 * Compatible with Mustache templating
 */

const MauserFilters = (function() {
    'use strict';

    let filtersContainer = null;
    let productsContainer = null;
    let allProducts = [];
    let filteredProducts = [];
    
    const state = {
        category: 'all',
        brand: [],
        priceMin: 0,
        priceMax: Infinity,
        rating: 0,
        inStock: false,
        sort: 'relevance',
        search: ''
    };

    // Initialize filters
    function init(options = {}) {
        filtersContainer = options.filtersContainer || document.querySelector('.filters-sidebar, .sidebar');
        productsContainer = options.productsContainer || document.querySelector('.products-grid');

        if (!productsContainer) return;

        // Get initial products from DOM or load from API
        if (options.products) {
            allProducts = options.products;
            filteredProducts = [...allProducts];
            applyFilters();
        }

        // Check URL parameters
        parseUrlParams();
        
        bindEvents();
        console.log('🔧 Filters initialized');
    }

    // Parse URL parameters
    function parseUrlParams() {
        const params = new URLSearchParams(window.location.search);
        
        if (params.get('search')) state.search = params.get('search');
        if (params.get('category')) state.category = params.get('category');
        if (params.get('sort')) state.sort = params.get('sort');
        if (params.get('minPrice')) state.priceMin = parseFloat(params.get('minPrice')) || 0;
        if (params.get('maxPrice')) state.priceMax = parseFloat(params.get('maxPrice')) || Infinity;
    }

    // Update URL with current filters
    function updateUrl() {
        const params = new URLSearchParams();
        
        if (state.search) params.set('search', state.search);
        if (state.category !== 'all') params.set('category', state.category);
        if (state.sort !== 'relevance') params.set('sort', state.sort);
        if (state.priceMin > 0) params.set('minPrice', state.priceMin);
        if (state.priceMax < Infinity) params.set('maxPrice', state.priceMax);

        const newUrl = `${window.location.pathname}${params.toString() ? '?' + params.toString() : ''}`;
        window.history.replaceState({}, '', newUrl);
    }

    // Bind events
    function bindEvents() {
        // Category filter
        document.querySelectorAll('[data-filter-category]').forEach(el => {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                state.category = el.dataset.filterCategory;
                updateActiveClass(el, '[data-filter-category]');
                applyFilters();
            });
        });

        // Brand filter (checkboxes)
        document.querySelectorAll('[data-filter-brand]').forEach(el => {
            el.addEventListener('change', () => {
                const brand = el.dataset.filterBrand;
                if (el.checked) {
                    state.brand.push(brand);
                } else {
                    state.brand = state.brand.filter(b => b !== brand);
                }
                applyFilters();
            });
        });

        // Price range
        const priceMinInput = document.querySelector('[data-filter-price-min]');
        const priceMaxInput = document.querySelector('[data-filter-price-max]');
        
        if (priceMinInput) {
            priceMinInput.addEventListener('input', Mauser.utils.debounce(() => {
                state.priceMin = parseFloat(priceMinInput.value) || 0;
                applyFilters();
            }, 500));
        }

        if (priceMaxInput) {
            priceMaxInput.addEventListener('input', Mauser.utils.debounce(() => {
                state.priceMax = parseFloat(priceMaxInput.value) || Infinity;
                applyFilters();
            }, 500));
        }

        // Rating filter
        document.querySelectorAll('[data-filter-rating]').forEach(el => {
            el.addEventListener('click', () => {
                state.rating = parseInt(el.dataset.filterRating) || 0;
                updateActiveClass(el, '[data-filter-rating]');
                applyFilters();
            });
        });

        // In stock filter
        const stockCheckbox = document.querySelector('[data-filter-stock]');
        if (stockCheckbox) {
            stockCheckbox.addEventListener('change', () => {
                state.inStock = stockCheckbox.checked;
                applyFilters();
            });
        }

        // Sort dropdown
        const sortSelect = document.querySelector('[data-filter-sort]');
        if (sortSelect) {
            sortSelect.addEventListener('change', () => {
                state.sort = sortSelect.value;
                applyFilters();
            });
        }

        // Clear filters button
        document.querySelectorAll('[data-filter-clear]').forEach(el => {
            el.addEventListener('click', clearFilters);
        });
    }

    // Update active class for single-select filters
    function updateActiveClass(activeEl, selector) {
        document.querySelectorAll(selector).forEach(el => {
            el.classList.remove('active');
        });
        activeEl.classList.add('active');
    }

    // Apply all filters
    function applyFilters() {
        filteredProducts = allProducts.filter(product => {
            // Category filter
            if (state.category !== 'all') {
                if (product.category?.toLowerCase() !== state.category.toLowerCase()) {
                    return false;
                }
            }

            // Brand filter
            if (state.brand.length > 0) {
                if (!state.brand.includes(product.brand)) {
                    return false;
                }
            }

            // Price filter
            const price = parsePrice(product.price);
            if (price < state.priceMin || price > state.priceMax) {
                return false;
            }

            // Rating filter
            if (state.rating > 0) {
                if ((product.rating || 0) < state.rating) {
                    return false;
                }
            }

            // Stock filter
            if (state.inStock) {
                const stockText = (product.stock || '').toLowerCase();
                if (stockText.includes('esgotado') || stockText.includes('indisponível')) {
                    return false;
                }
            }

            // Search filter
            if (state.search) {
                const searchLower = state.search.toLowerCase();
                const name = (product.name || '').toLowerCase();
                const description = (product.description || '').toLowerCase();
                if (!name.includes(searchLower) && !description.includes(searchLower)) {
                    return false;
                }
            }

            return true;
        });

        // Apply sorting
        sortProducts();

        // Update URL
        updateUrl();

        // Render results
        renderProducts();

        // Update count
        updateResultCount();
    }

    // Sort products
    function sortProducts() {
        switch (state.sort) {
            case 'price-asc':
                filteredProducts.sort((a, b) => parsePrice(a.price) - parsePrice(b.price));
                break;
            case 'price-desc':
                filteredProducts.sort((a, b) => parsePrice(b.price) - parsePrice(a.price));
                break;
            case 'name-asc':
                filteredProducts.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
                break;
            case 'name-desc':
                filteredProducts.sort((a, b) => (b.name || '').localeCompare(a.name || ''));
                break;
            case 'rating':
                filteredProducts.sort((a, b) => (b.rating || 0) - (a.rating || 0));
                break;
            case 'newest':
                filteredProducts.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
                break;
            default: // relevance - keep original order
                break;
        }
    }

    // Parse price from string
    function parsePrice(priceStr) {
        if (typeof priceStr === 'number') return priceStr;
        return parseFloat((priceStr || '0').replace(/[^\d.,]/g, '').replace(',', '.')) || 0;
    }

    // Render filtered products
    function renderProducts() {
        if (!productsContainer) return;

        if (filteredProducts.length === 0) {
            productsContainer.innerHTML = `
                <div class="no-products" style="grid-column: 1 / -1; text-align: center; padding: 60px 20px;">
                    <svg viewBox="0 0 24 24" width="64" height="64" fill="#ddd">
                        <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
                    </svg>
                    <h3 style="margin-top: 20px; color: #333;">Nenhum produto encontrado</h3>
                    <p style="color: #666; margin-top: 8px;">Tente ajustar os filtros ou a pesquisa</p>
                    <button onclick="MauserFilters.clearFilters()" style="margin-top: 20px; padding: 10px 20px; background: #F1352B; color: white; border: none; border-radius: 6px; cursor: pointer;">
                        Limpar Filtros
                    </button>
                </div>
            `;
            return;
        }

        productsContainer.innerHTML = filteredProducts.map(product => `
            <div class="product-card" data-product-id="${product.id || ''}" data-category="${product.category || ''}">
                <div class="product-image-wrapper">
                    <img src="${Mauser.utils.escapeHtml(product.image)}" alt="${Mauser.utils.escapeHtml(product.name)}" class="product-image">
                    <button class="favorite-btn ${window.MauserWishlist?.hasItem(product.id) ? 'active' : ''}" aria-label="Adicionar aos favoritos">
                        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="currentColor"/>
                        </svg>
                    </button>
                </div>
                <div class="product-info">
                    <h3 class="product-name">${Mauser.utils.escapeHtml(product.name)}</h3>
                    <div class="product-price">${Mauser.utils.escapeHtml(product.price)}</div>
                    ${product.badge ? `<div class="shipping-badge"><span>${Mauser.utils.escapeHtml(product.badge)}</span></div>` : ''}
                    ${product.stock ? `<div class="stock-status"><span class="stock-text">${Mauser.utils.escapeHtml(product.stock)}</span></div>` : ''}
                </div>
            </div>
        `).join('');
    }

    // Update result count display
    function updateResultCount() {
        const countEl = document.querySelector('[data-filter-count]');
        if (countEl) {
            countEl.textContent = `${filteredProducts.length} produto${filteredProducts.length !== 1 ? 's' : ''} encontrado${filteredProducts.length !== 1 ? 's' : ''}`;
        }
    }

    // Clear all filters
    function clearFilters() {
        state.category = 'all';
        state.brand = [];
        state.priceMin = 0;
        state.priceMax = Infinity;
        state.rating = 0;
        state.inStock = false;
        state.sort = 'relevance';
        state.search = '';

        // Reset UI elements
        document.querySelectorAll('[data-filter-category]').forEach(el => {
            el.classList.toggle('active', el.dataset.filterCategory === 'all');
        });
        document.querySelectorAll('[data-filter-brand]').forEach(el => el.checked = false);
        document.querySelectorAll('[data-filter-price-min]').forEach(el => el.value = '');
        document.querySelectorAll('[data-filter-price-max]').forEach(el => el.value = '');
        document.querySelectorAll('[data-filter-rating]').forEach(el => el.classList.remove('active'));
        document.querySelectorAll('[data-filter-stock]').forEach(el => el.checked = false);
        document.querySelectorAll('[data-filter-sort]').forEach(el => el.value = 'relevance');

        applyFilters();
        Mauser.toast.info('Filtros limpos');
    }

    // Set products externally
    function setProducts(products) {
        allProducts = products;
        filteredProducts = [...allProducts];
        applyFilters();
    }

    // Get current state
    function getState() {
        return { ...state };
    }

    // Get filtered products
    function getFilteredProducts() {
        return [...filteredProducts];
    }

    // Public API
    return {
        init,
        applyFilters,
        clearFilters,
        setProducts,
        getState,
        getFilteredProducts,
        setCategory: (cat) => { state.category = cat; applyFilters(); },
        setSort: (sort) => { state.sort = sort; applyFilters(); },
        setSearch: (search) => { state.search = search; applyFilters(); }
    };

})();

// Make globally available
window.MauserFilters = MauserFilters;
