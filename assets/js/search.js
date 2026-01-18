/**
 * Search Functionality - Mauser Website
 * Handles product search with autocomplete
 * Compatible with Mustache templating
 */

const MauserSearch = (function() {
    'use strict';

    let searchInput = null;
    let searchResults = null;
    let products = [];
    let isLoading = false;
    let recentSearches = [];

    const config = {
        minChars: 2,
        maxResults: 8,
        maxRecentSearches: 5,
        debounceMs: 300
    };

    // Initialize search
    function init() {
        searchInput = document.querySelector('.search-input');
        if (!searchInput) return;

        createResultsDropdown();
        bindEvents();
        loadRecentSearches();
        loadProducts();

        console.log('🔍 Search initialized');
    }

    // Load products for search
    async function loadProducts() {
        try {
            const data = await Mauser.api.get('list-products.php');
            if (data.success && Array.isArray(data.products)) {
                products = data.products;
            }
        } catch (error) {
            console.warn('Could not load products for search:', error);
        }
    }

    // Create results dropdown
    function createResultsDropdown() {
        searchResults = document.createElement('div');
        searchResults.className = 'search-results-dropdown';
        searchResults.style.cssText = `
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: white;
            border: 1px solid #ddd;
            border-top: none;
            border-radius: 0 0 8px 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
            display: none;
            max-height: 400px;
            overflow-y: auto;
            z-index: 1000;
        `;

        const searchContainer = searchInput.closest('.search-bar') || searchInput.parentElement;
        searchContainer.style.position = 'relative';
        searchContainer.appendChild(searchResults);
    }

    // Bind events
    function bindEvents() {
        // Search input
        const debouncedSearch = Mauser.utils.debounce(performSearch, config.debounceMs);
        
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.trim();
            if (query.length >= config.minChars) {
                debouncedSearch(query);
            } else if (query.length === 0) {
                showRecentSearches();
            } else {
                hideResults();
            }
        });

        // Focus/blur
        searchInput.addEventListener('focus', () => {
            if (searchInput.value.trim().length >= config.minChars) {
                performSearch(searchInput.value.trim());
            } else {
                showRecentSearches();
            }
        });

        // Click outside to close
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-bar')) {
                hideResults();
            }
        });

        // Keyboard navigation
        searchInput.addEventListener('keydown', handleKeyboard);

        // Search form submit
        const searchForm = searchInput.closest('form');
        if (searchForm) {
            searchForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const query = searchInput.value.trim();
                if (query) {
                    saveRecentSearch(query);
                    window.location.href = `/products.html?search=${encodeURIComponent(query)}`;
                }
            });
        }

        // Search button click
        const searchBtn = document.querySelector('.search-btn');
        if (searchBtn) {
            searchBtn.addEventListener('click', () => {
                const query = searchInput.value.trim();
                if (query) {
                    saveRecentSearch(query);
                    window.location.href = `/products.html?search=${encodeURIComponent(query)}`;
                }
            });
        }
    }

    // Perform search
    function performSearch(query) {
        if (isLoading) return;

        const normalizedQuery = query.toLowerCase();
        
        // Filter products
        const results = products.filter(product => {
            const name = (product.name || '').toLowerCase();
            return name.includes(normalizedQuery);
        }).slice(0, config.maxResults);

        renderResults(results, query);
    }

    // Render search results
    function renderResults(results, query) {
        if (results.length === 0) {
            searchResults.innerHTML = `
                <div class="search-no-results" style="padding: 20px; text-align: center; color: #666;">
                    <p>Nenhum resultado encontrado para "<strong>${Mauser.utils.escapeHtml(query)}</strong>"</p>
                    <p style="font-size: 13px; margin-top: 8px;">Tente com outras palavras-chave</p>
                </div>
            `;
            showResults();
            return;
        }

        const resultsHtml = results.map((product, index) => `
            <a href="/products.html?product=${product.id}" class="search-result-item" data-index="${index}" 
               style="display: flex; align-items: center; gap: 12px; padding: 10px 16px; text-decoration: none; color: inherit; border-bottom: 1px solid #f0f0f0; transition: background 0.2s;">
                <img src="${Mauser.utils.escapeHtml(product.image)}" alt="" 
                     style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px; background: #f5f5f5;">
                <div style="flex: 1; min-width: 0;">
                    <div style="font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                        ${highlightMatch(product.name, query)}
                    </div>
                    <div style="font-size: 13px; color: #F1352B; font-weight: 600;">${Mauser.utils.escapeHtml(product.price)}</div>
                </div>
            </a>
        `).join('');

        searchResults.innerHTML = `
            ${resultsHtml}
            <a href="/products.html?search=${encodeURIComponent(query)}" class="search-view-all" 
               style="display: block; padding: 12px 16px; text-align: center; background: #f9f9f9; color: #F1352B; text-decoration: none; font-weight: 600;">
                Ver todos os resultados →
            </a>
        `;

        // Hover effect
        searchResults.querySelectorAll('.search-result-item').forEach(item => {
            item.addEventListener('mouseenter', () => {
                item.style.background = '#f5f5f5';
            });
            item.addEventListener('mouseleave', () => {
                item.style.background = 'transparent';
            });
        });

        showResults();
    }

    // Highlight matching text
    function highlightMatch(text, query) {
        const escapedText = Mauser.utils.escapeHtml(text);
        const escapedQuery = Mauser.utils.escapeHtml(query);
        const regex = new RegExp(`(${escapedQuery})`, 'gi');
        return escapedText.replace(regex, '<mark style="background: #fff3cd; padding: 0 2px;">$1</mark>');
    }

    // Show recent searches
    function showRecentSearches() {
        if (recentSearches.length === 0) {
            hideResults();
            return;
        }

        const recentHtml = recentSearches.map(query => `
            <div class="search-recent-item" data-query="${Mauser.utils.escapeHtml(query)}" 
                 style="display: flex; align-items: center; gap: 10px; padding: 10px 16px; cursor: pointer; border-bottom: 1px solid #f0f0f0;">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="#999">
                    <path d="M13 3c-4.97 0-9 4.03-9 9H1l3.89 3.89.07.14L9 12H6c0-3.87 3.13-7 7-7s7 3.13 7 7-3.13 7-7 7c-1.93 0-3.68-.79-4.94-2.06l-1.42 1.42C8.27 19.99 10.51 21 13 21c4.97 0 9-4.03 9-9s-4.03-9-9-9zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z"/>
                </svg>
                <span style="flex: 1;">${Mauser.utils.escapeHtml(query)}</span>
                <button class="search-recent-remove" data-query="${Mauser.utils.escapeHtml(query)}" 
                        style="background: none; border: none; cursor: pointer; color: #999; padding: 4px;">✕</button>
            </div>
        `).join('');

        searchResults.innerHTML = `
            <div class="search-recent-header" style="padding: 10px 16px; font-size: 12px; color: #999; text-transform: uppercase; letter-spacing: 0.5px; border-bottom: 1px solid #eee;">
                Pesquisas recentes
            </div>
            ${recentHtml}
        `;

        // Bind events
        searchResults.querySelectorAll('.search-recent-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (e.target.classList.contains('search-recent-remove')) {
                    removeRecentSearch(e.target.dataset.query);
                    showRecentSearches();
                } else {
                    const query = item.dataset.query;
                    searchInput.value = query;
                    performSearch(query);
                }
            });
        });

        showResults();
    }

    // Keyboard navigation
    function handleKeyboard(e) {
        const items = searchResults.querySelectorAll('.search-result-item, .search-recent-item');
        const activeItem = searchResults.querySelector('.search-item-active');
        let activeIndex = -1;

        items.forEach((item, index) => {
            if (item.classList.contains('search-item-active')) {
                activeIndex = index;
            }
        });

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                if (activeItem) activeItem.classList.remove('search-item-active');
                activeIndex = (activeIndex + 1) % items.length;
                items[activeIndex]?.classList.add('search-item-active');
                items[activeIndex]?.scrollIntoView({ block: 'nearest' });
                break;

            case 'ArrowUp':
                e.preventDefault();
                if (activeItem) activeItem.classList.remove('search-item-active');
                activeIndex = activeIndex <= 0 ? items.length - 1 : activeIndex - 1;
                items[activeIndex]?.classList.add('search-item-active');
                items[activeIndex]?.scrollIntoView({ block: 'nearest' });
                break;

            case 'Enter':
                if (activeItem) {
                    e.preventDefault();
                    activeItem.click();
                }
                break;

            case 'Escape':
                hideResults();
                searchInput.blur();
                break;
        }
    }

    // Recent searches management
    function loadRecentSearches() {
        recentSearches = Mauser.storage.get('recent_searches', []);
    }

    function saveRecentSearch(query) {
        recentSearches = recentSearches.filter(s => s !== query);
        recentSearches.unshift(query);
        recentSearches = recentSearches.slice(0, config.maxRecentSearches);
        Mauser.storage.set('recent_searches', recentSearches);
    }

    function removeRecentSearch(query) {
        recentSearches = recentSearches.filter(s => s !== query);
        Mauser.storage.set('recent_searches', recentSearches);
    }

    // Show/hide results
    function showResults() {
        searchResults.style.display = 'block';
    }

    function hideResults() {
        searchResults.style.display = 'none';
    }

    // Initialize on DOM ready
    Mauser.ready(init);

    // Public API
    return {
        init,
        performSearch,
        hideResults,
        clearRecentSearches: () => {
            recentSearches = [];
            Mauser.storage.remove('recent_searches');
        }
    };

})();

// Make globally available
window.MauserSearch = MauserSearch;
