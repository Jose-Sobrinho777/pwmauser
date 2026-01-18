/**
 * Cart Management - Mauser Website
 * Handles shopping cart functionality
 * Compatible with Mustache templating
 */

const MauserCart = (function() {
    'use strict';

    const STORAGE_KEY = 'cart';
    let cart = [];
    let listeners = [];

    // Initialize cart from storage
    function init() {
        cart = Mauser.storage.get(STORAGE_KEY, []);
        updateCartUI();
        console.log('🛒 Cart initialized with', cart.length, 'items');
    }

    // Save cart to storage
    function save() {
        Mauser.storage.set(STORAGE_KEY, cart);
        notifyListeners();
        updateCartUI();
    }

    // Add item to cart
    function addItem(product, quantity = 1) {
        const existingIndex = cart.findIndex(item => item.id === product.id);

        if (existingIndex > -1) {
            cart[existingIndex].quantity += quantity;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: parseFloat(product.price) || 0,
                image: product.image,
                quantity: quantity
            });
        }

        save();
        Mauser.toast.success(`${product.name} adicionado ao carrinho!`);
        animateCartButton();
    }

    // Remove item from cart
    function removeItem(productId) {
        const index = cart.findIndex(item => item.id === productId);
        if (index > -1) {
            const removed = cart.splice(index, 1)[0];
            save();
            Mauser.toast.info(`${removed.name} removido do carrinho`);
        }
    }

    // Update item quantity
    function updateQuantity(productId, quantity) {
        const item = cart.find(item => item.id === productId);
        if (item) {
            if (quantity <= 0) {
                removeItem(productId);
            } else {
                item.quantity = quantity;
                save();
            }
        }
    }

    // Get cart items
    function getItems() {
        return [...cart];
    }

    // Get cart count
    function getCount() {
        return cart.reduce((total, item) => total + item.quantity, 0);
    }

    // Get cart total
    function getTotal() {
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    // Clear cart
    function clear() {
        cart = [];
        save();
        Mauser.toast.info('Carrinho esvaziado');
    }

    // Check if product is in cart
    function hasItem(productId) {
        return cart.some(item => item.id === productId);
    }

    // Update cart UI elements
    function updateCartUI() {
        // Update cart count badge
        const countElements = document.querySelectorAll('.cart-count, [data-cart-count]');
        const count = getCount();
        
        countElements.forEach(el => {
            el.textContent = count;
            el.style.display = count > 0 ? 'flex' : 'none';
        });

        // Update cart total
        const totalElements = document.querySelectorAll('.cart-total, [data-cart-total]');
        totalElements.forEach(el => {
            el.textContent = Mauser.utils.formatPrice(getTotal());
        });

        // Update header cart info
        const cartInfo = document.querySelector('.cart-info');
        if (cartInfo) {
            const countEl = cartInfo.querySelector('.cart-count') || cartInfo.querySelector('span:first-child');
            const totalEl = cartInfo.querySelector('.cart-total') || cartInfo.querySelector('span:last-child');
            
            if (countEl) countEl.textContent = `${count} produtos`;
            if (totalEl) totalEl.textContent = Mauser.utils.formatPrice(getTotal());
        }
    }

    // Animate cart button on add
    function animateCartButton() {
        const cartBtn = document.querySelector('.cart-btn');
        if (cartBtn) {
            cartBtn.style.transform = 'scale(1.2)';
            setTimeout(() => {
                cartBtn.style.transform = 'scale(1)';
            }, 200);
        }
    }

    // Subscribe to cart changes
    function subscribe(callback) {
        listeners.push(callback);
        return () => {
            listeners = listeners.filter(cb => cb !== callback);
        };
    }

    // Notify all listeners
    function notifyListeners() {
        listeners.forEach(callback => callback(cart));
    }

    // Render cart dropdown/sidebar
    function renderCartPreview(container) {
        const items = getItems();
        
        if (items.length === 0) {
            container.innerHTML = `
                <div class="cart-empty" style="text-align: center; padding: 40px 20px;">
                    <svg viewBox="0 0 24 24" width="48" height="48" fill="#ccc">
                        <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>
                    </svg>
                    <p style="margin-top: 15px; color: #666;">O seu carrinho está vazio</p>
                    <a href="/products.html" class="btn-primary" style="display: inline-block; margin-top: 15px; padding: 10px 20px; background: #F1352B; color: white; text-decoration: none; border-radius: 5px;">
                        Ver Produtos
                    </a>
                </div>
            `;
            return;
        }

        const itemsHtml = items.map(item => `
            <div class="cart-item" data-id="${item.id}" style="display: flex; gap: 12px; padding: 12px; border-bottom: 1px solid #eee;">
                <img src="${Mauser.utils.escapeHtml(item.image)}" alt="${Mauser.utils.escapeHtml(item.name)}" 
                     style="width: 60px; height: 60px; object-fit: cover; border-radius: 4px;">
                <div style="flex: 1;">
                    <h4 style="margin: 0 0 4px; font-size: 14px; font-weight: 500;">${Mauser.utils.escapeHtml(item.name)}</h4>
                    <p style="margin: 0; color: #F1352B; font-weight: 600;">${Mauser.utils.formatPrice(item.price)}</p>
                    <div style="display: flex; align-items: center; gap: 8px; margin-top: 8px;">
                        <button class="qty-btn qty-minus" data-id="${item.id}" style="width: 24px; height: 24px; border: 1px solid #ddd; background: white; cursor: pointer; border-radius: 4px;">-</button>
                        <span style="min-width: 20px; text-align: center;">${item.quantity}</span>
                        <button class="qty-btn qty-plus" data-id="${item.id}" style="width: 24px; height: 24px; border: 1px solid #ddd; background: white; cursor: pointer; border-radius: 4px;">+</button>
                        <button class="cart-item-remove" data-id="${item.id}" style="margin-left: auto; color: #dc3545; background: none; border: none; cursor: pointer;">
                            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                                <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        container.innerHTML = `
            <div class="cart-items" style="max-height: 300px; overflow-y: auto;">
                ${itemsHtml}
            </div>
            <div class="cart-footer" style="padding: 16px; border-top: 2px solid #eee;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
                    <span style="font-weight: 600;">Total:</span>
                    <span style="font-weight: 700; color: #F1352B; font-size: 18px;">${Mauser.utils.formatPrice(getTotal())}</span>
                </div>
                <button class="cart-checkout-btn" style="width: 100%; padding: 12px; background: #F1352B; color: white; border: none; border-radius: 6px; font-weight: 600; cursor: pointer;">
                    Finalizar Compra
                </button>
                <button class="cart-clear-btn" style="width: 100%; padding: 8px; background: transparent; color: #666; border: 1px solid #ddd; border-radius: 6px; margin-top: 8px; cursor: pointer;">
                    Esvaziar Carrinho
                </button>
            </div>
        `;

        // Bind events
        container.querySelectorAll('.qty-minus').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.id;
                const item = cart.find(i => i.id === id);
                if (item) updateQuantity(id, item.quantity - 1);
                renderCartPreview(container);
            });
        });

        container.querySelectorAll('.qty-plus').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.id;
                const item = cart.find(i => i.id === id);
                if (item) updateQuantity(id, item.quantity + 1);
                renderCartPreview(container);
            });
        });

        container.querySelectorAll('.cart-item-remove').forEach(btn => {
            btn.addEventListener('click', () => {
                removeItem(btn.dataset.id);
                renderCartPreview(container);
            });
        });

        const clearBtn = container.querySelector('.cart-clear-btn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                clear();
                renderCartPreview(container);
            });
        }

        const checkoutBtn = container.querySelector('.cart-checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                window.location.href = '/checkout.html';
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
        updateQuantity,
        getItems,
        getCount,
        getTotal,
        clear,
        hasItem,
        subscribe,
        renderCartPreview
    };

})();

// Make globally available
window.MauserCart = MauserCart;
