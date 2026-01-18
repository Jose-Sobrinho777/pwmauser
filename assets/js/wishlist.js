/**
 * Wishlist Management - Mauser Website
 * Handles favorites/wishlist functionality
 * Compatible with Mustache templating
 */

const MauserWishlist = (function() {
    'use strict';

    const STORAGE_KEY = 'wishlist';
    let wishlist = [];
    let listeners = [];

    // Initialize wishlist from storage
    function init() {
        wishlist = Mauser.storage.get(STORAGE_KEY, []);
        updateUI();
        bindFavoriteButtons();
        console.log('❤️ Wishlist initialized with', wishlist.length, 'items');
    }

    // Save wishlist to storage
    function save() {
        Mauser.storage.set(STORAGE_KEY, wishlist);
        notifyListeners();
        updateUI();
    }

    // Add item to wishlist
    function addItem(product) {
        if (!hasItem(product.id)) {
            wishlist.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                addedAt: new Date().toISOString()
            });
            save();
            Mauser.toast.success(`${product.name} adicionado aos favoritos!`);
            return true;
        }
        return false;
    }

    // Remove item from wishlist
    function removeItem(productId) {
        const index = wishlist.findIndex(item => item.id === productId);
        if (index > -1) {
            const removed = wishlist.splice(index, 1)[0];
            save();
            Mauser.toast.info(`${removed.name} removido dos favoritos`);
            return true;
        }
        return false;
    }

    // Toggle item in wishlist
    function toggleItem(product) {
        if (hasItem(product.id)) {
            removeItem(product.id);
            return false;
        } else {
            addItem(product);
            return true;
        }
    }

    // Get wishlist items
    function getItems() {
        return [...wishlist];
    }

    // Get wishlist count
    function getCount() {
        return wishlist.length;
    }

    // Check if product is in wishlist
    function hasItem(productId) {
        return wishlist.some(item => item.id === productId);
    }

    // Clear wishlist
    function clear() {
        wishlist = [];
        save();
        Mauser.toast.info('Favoritos limpos');
    }

    // Move item to cart
    function moveToCart(productId) {
        const item = wishlist.find(i => i.id === productId);
        if (item && window.MauserCart) {
            MauserCart.addItem(item);
            removeItem(productId);
        }
    }

    // Update UI elements
    function updateUI() {
        // Update wishlist count
        const countElements = document.querySelectorAll('.wishlist-count, [data-wishlist-count]');
        const count = getCount();
        
        countElements.forEach(el => {
            el.textContent = count;
            el.style.display = count > 0 ? 'flex' : 'none';
        });

        // Update favorite button states
        document.querySelectorAll('.favorite-btn, [data-favorite]').forEach(btn => {
            const productId = btn.dataset.productId || btn.closest('[data-product-id]')?.dataset.productId;
            if (productId) {
                btn.classList.toggle('active', hasItem(productId));
            }
        });
    }

    // Bind click events to favorite buttons
    function bindFavoriteButtons() {
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('.favorite-btn, [data-favorite]');
            if (!btn) return;

            e.preventDefault();
            e.stopPropagation();

            // Get product data from parent card or data attributes
            const card = btn.closest('.product-card, .chargers-product-card, [data-product]');
            if (!card) return;

            const product = {
                id: card.dataset.productId || card.querySelector('[data-id]')?.dataset.id || 
                    Mauser.utils.generateId(),
                name: card.querySelector('.product-name, .chargers-product-name, h3')?.textContent || 'Produto',
                price: card.querySelector('.product-price, .chargers-product-price, .price')?.textContent || '0€',
                image: card.querySelector('.product-image img, .chargers-product-image img, img')?.src || ''
            };

            const isAdded = toggleItem(product);
            btn.classList.toggle('active', isAdded);
            
            // Animate heart
            btn.style.transform = 'scale(1.3)';
            setTimeout(() => {
                btn.style.transform = 'scale(1)';
            }, 200);
        });
    }

    // Subscribe to wishlist changes
    function subscribe(callback) {
        listeners.push(callback);
        return () => {
            listeners = listeners.filter(cb => cb !== callback);
        };
    }

    // Notify all listeners
    function notifyListeners() {
        listeners.forEach(callback => callback(wishlist));
    }

    // Render wishlist
    function renderWishlist(container) {
        const items = getItems();

        if (items.length === 0) {
            container.innerHTML = `
                <div class="wishlist-empty" style="text-align: center; padding: 60px 20px;">
                    <svg viewBox="0 0 24 24" width="64" height="64" fill="#ddd">
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                    </svg>
                    <h3 style="margin-top: 20px; color: #333;">A sua lista de desejos está vazia</h3>
                    <p style="color: #666; margin-top: 8px;">Adicione produtos aos favoritos para os ver aqui</p>
                    <a href="/products.html" style="display: inline-block; margin-top: 20px; padding: 12px 24px; background: #F1352B; color: white; text-decoration: none; border-radius: 6px; font-weight: 600;">
                        Explorar Produtos
                    </a>
                </div>
            `;
            return;
        }

        const itemsHtml = items.map(item => `
            <div class="wishlist-item" data-id="${item.id}" style="display: flex; gap: 16px; padding: 16px; border: 1px solid #eee; border-radius: 8px; margin-bottom: 12px;">
                <img src="${Mauser.utils.escapeHtml(item.image)}" alt="${Mauser.utils.escapeHtml(item.name)}" 
                     style="width: 80px; height: 80px; object-fit: cover; border-radius: 6px;">
                <div style="flex: 1;">
                    <h4 style="margin: 0 0 8px; font-size: 16px;">${Mauser.utils.escapeHtml(item.name)}</h4>
                    <p style="margin: 0; color: #F1352B; font-weight: 700; font-size: 18px;">${Mauser.utils.escapeHtml(item.price)}</p>
                    <div style="display: flex; gap: 10px; margin-top: 12px;">
                        <button class="wishlist-add-cart" data-id="${item.id}" style="padding: 8px 16px; background: #F1352B; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 13px;">
                            Adicionar ao Carrinho
                        </button>
                        <button class="wishlist-remove" data-id="${item.id}" style="padding: 8px 16px; background: transparent; color: #666; border: 1px solid #ddd; border-radius: 4px; cursor: pointer; font-size: 13px;">
                            Remover
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = `
            <div class="wishlist-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h2 style="margin: 0;">Os Meus Favoritos (${items.length})</h2>
                <button class="wishlist-clear-all" style="padding: 8px 16px; background: transparent; color: #dc3545; border: 1px solid #dc3545; border-radius: 4px; cursor: pointer;">
                    Limpar Todos
                </button>
            </div>
            <div class="wishlist-items">
                ${itemsHtml}
            </div>
        `;

        // Bind events
        container.querySelectorAll('.wishlist-add-cart').forEach(btn => {
            btn.addEventListener('click', () => moveToCart(btn.dataset.id));
        });

        container.querySelectorAll('.wishlist-remove').forEach(btn => {
            btn.addEventListener('click', () => {
                removeItem(btn.dataset.id);
                renderWishlist(container);
            });
        });

        const clearAllBtn = container.querySelector('.wishlist-clear-all');
        if (clearAllBtn) {
            clearAllBtn.addEventListener('click', () => {
                if (confirm('Tem certeza que deseja limpar todos os favoritos?')) {
                    clear();
                    renderWishlist(container);
                }
            });
        }
    }

    // Initialize on DOM ready
    Mauser.ready(init);

    // Public API
    return {
        init,
        addItem,
        removeItem,
        toggleItem,
        getItems,
        getCount,
        hasItem,
        clear,
        moveToCart,
        subscribe,
        renderWishlist
    };

})();

// Make globally available
window.MauserWishlist = MauserWishlist;
