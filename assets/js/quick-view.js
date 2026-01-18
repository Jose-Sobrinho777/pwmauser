/**
 * Product Quick View Modal - Mauser Website
 * Quick view popup for products
 */

const MauserQuickView = (function() {
    'use strict';

    let modal = null;

    // Create modal structure
    function createModal() {
        if (modal) return;

        modal = document.createElement('div');
        modal.className = 'quick-view-modal';
        modal.innerHTML = `
            <div class="quick-view-overlay"></div>
            <div class="quick-view-container">
                <button class="quick-view-close">&times;</button>
                <div class="quick-view-content">
                    <div class="quick-view-gallery">
                        <div class="quick-view-main-image">
                            <img src="" alt="">
                        </div>
                        <div class="quick-view-thumbnails"></div>
                    </div>
                    <div class="quick-view-details">
                        <div class="quick-view-badge"></div>
                        <h2 class="quick-view-title"></h2>
                        <div class="quick-view-rating"></div>
                        <div class="quick-view-price"></div>
                        <div class="quick-view-stock"></div>
                        <p class="quick-view-description"></p>
                        <div class="quick-view-variants"></div>
                        <div class="quick-view-quantity">
                            <label>Quantidade:</label>
                            <div class="quantity-selector">
                                <button type="button" class="quantity-btn quantity-minus">−</button>
                                <input type="number" class="quantity-input" value="1" min="1" max="99">
                                <button type="button" class="quantity-btn quantity-plus">+</button>
                            </div>
                        </div>
                        <div class="quick-view-actions">
                            <button class="quick-view-add-cart">
                                <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
                                    <path d="M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z"/>
                                </svg>
                                Adicionar ao Carrinho
                            </button>
                            <button class="quick-view-wishlist" data-tooltip="Adicionar aos Favoritos">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="24" height="24">
                                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                                </svg>
                            </button>
                        </div>
                        <a href="#" class="quick-view-link">Ver todos os detalhes →</a>
                    </div>
                </div>
            </div>
        `;

        const style = document.createElement('style');
        style.textContent = `
            .quick-view-modal {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: 10000;
                display: none;
                align-items: center;
                justify-content: center;
                padding: 20px;
            }
            .quick-view-modal.active {
                display: flex;
            }
            .quick-view-overlay {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.6);
                animation: fadeIn 0.3s ease;
            }
            .quick-view-container {
                position: relative;
                background: white;
                border-radius: 16px;
                max-width: 900px;
                width: 100%;
                max-height: 90vh;
                overflow-y: auto;
                animation: slideUp 0.3s ease;
                box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            }
            @keyframes slideUp {
                from { transform: translateY(30px); opacity: 0; }
                to { transform: translateY(0); opacity: 1; }
            }
            .quick-view-close {
                position: absolute;
                top: 15px;
                right: 15px;
                width: 40px;
                height: 40px;
                border: none;
                background: #f5f5f5;
                border-radius: 50%;
                font-size: 24px;
                cursor: pointer;
                z-index: 10;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.2s;
            }
            .quick-view-close:hover {
                background: #e0e0e0;
                transform: rotate(90deg);
            }
            .quick-view-content {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 0;
            }
            @media (max-width: 768px) {
                .quick-view-content {
                    grid-template-columns: 1fr;
                }
            }
            .quick-view-gallery {
                padding: 30px;
                background: #f9f9f9;
                border-radius: 16px 0 0 16px;
            }
            .quick-view-main-image {
                width: 100%;
                aspect-ratio: 1;
                display: flex;
                align-items: center;
                justify-content: center;
                background: white;
                border-radius: 12px;
                overflow: hidden;
                margin-bottom: 15px;
            }
            .quick-view-main-image img {
                max-width: 100%;
                max-height: 100%;
                object-fit: contain;
                transition: transform 0.3s ease;
            }
            .quick-view-main-image:hover img {
                transform: scale(1.05);
            }
            .quick-view-thumbnails {
                display: flex;
                gap: 10px;
                justify-content: center;
            }
            .quick-view-thumb {
                width: 60px;
                height: 60px;
                border-radius: 8px;
                overflow: hidden;
                cursor: pointer;
                border: 2px solid transparent;
                transition: all 0.2s;
            }
            .quick-view-thumb:hover,
            .quick-view-thumb.active {
                border-color: #F1352B;
            }
            .quick-view-thumb img {
                width: 100%;
                height: 100%;
                object-fit: cover;
            }
            .quick-view-details {
                padding: 30px;
                display: flex;
                flex-direction: column;
                gap: 15px;
            }
            .quick-view-badge {
                display: inline-block;
            }
            .quick-view-badge span {
                background: #F1352B;
                color: white;
                padding: 4px 12px;
                border-radius: 20px;
                font-size: 12px;
                font-weight: 600;
            }
            .quick-view-title {
                font-size: 24px;
                font-weight: 700;
                color: #333;
                margin: 0;
                line-height: 1.3;
            }
            .quick-view-rating {
                display: flex;
                align-items: center;
                gap: 8px;
                color: #ffc107;
            }
            .quick-view-rating .stars {
                font-size: 18px;
            }
            .quick-view-rating .count {
                color: #666;
                font-size: 14px;
            }
            .quick-view-price {
                font-size: 28px;
                font-weight: 700;
                color: #F1352B;
            }
            .quick-view-price .original {
                font-size: 16px;
                color: #999;
                text-decoration: line-through;
                margin-left: 10px;
                font-weight: 400;
            }
            .quick-view-stock {
                display: flex;
                align-items: center;
                gap: 8px;
                font-size: 14px;
            }
            .quick-view-stock.in-stock {
                color: #28a745;
            }
            .quick-view-stock.low-stock {
                color: #ffc107;
            }
            .quick-view-stock.out-of-stock {
                color: #dc3545;
            }
            .quick-view-stock::before {
                content: '';
                width: 8px;
                height: 8px;
                border-radius: 50%;
                background: currentColor;
            }
            .quick-view-description {
                color: #666;
                font-size: 14px;
                line-height: 1.6;
                margin: 0;
            }
            .quick-view-variants {
                display: flex;
                gap: 10px;
                flex-wrap: wrap;
            }
            .quick-view-variant {
                width: 40px;
                height: 40px;
                border-radius: 8px;
                border: 2px solid #ddd;
                cursor: pointer;
                overflow: hidden;
                transition: all 0.2s;
            }
            .quick-view-variant:hover,
            .quick-view-variant.active {
                border-color: #F1352B;
            }
            .quick-view-variant img {
                width: 100%;
                height: 100%;
                object-fit: cover;
            }
            .quick-view-quantity {
                display: flex;
                align-items: center;
                gap: 15px;
            }
            .quick-view-quantity label {
                font-weight: 600;
                color: #333;
            }
            .quick-view-actions {
                display: flex;
                gap: 12px;
                margin-top: 10px;
            }
            .quick-view-add-cart {
                flex: 1;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 10px;
                padding: 14px 24px;
                background: #F1352B;
                color: white;
                border: none;
                border-radius: 8px;
                font-size: 16px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.2s;
            }
            .quick-view-add-cart:hover {
                background: #d42d26;
                transform: translateY(-2px);
                box-shadow: 0 4px 12px rgba(241, 53, 43, 0.3);
            }
            .quick-view-wishlist {
                width: 50px;
                height: 50px;
                display: flex;
                align-items: center;
                justify-content: center;
                background: #f5f5f5;
                border: none;
                border-radius: 8px;
                cursor: pointer;
                transition: all 0.2s;
                color: #666;
            }
            .quick-view-wishlist:hover {
                background: #fee;
                color: #F1352B;
            }
            .quick-view-wishlist.active {
                background: #F1352B;
                color: white;
            }
            .quick-view-wishlist.active svg {
                fill: currentColor;
            }
            .quick-view-link {
                color: #F1352B;
                text-decoration: none;
                font-weight: 600;
                font-size: 14px;
                margin-top: 10px;
            }
            .quick-view-link:hover {
                text-decoration: underline;
            }
        `;
        document.head.appendChild(style);
        document.body.appendChild(modal);

        // Event listeners
        modal.querySelector('.quick-view-overlay').addEventListener('click', close);
        modal.querySelector('.quick-view-close').addEventListener('click', close);
        
        // Quantity controls
        modal.querySelector('.quantity-minus').addEventListener('click', () => {
            const input = modal.querySelector('.quantity-input');
            input.value = Math.max(1, parseInt(input.value) - 1);
        });
        modal.querySelector('.quantity-plus').addEventListener('click', () => {
            const input = modal.querySelector('.quantity-input');
            input.value = Math.min(99, parseInt(input.value) + 1);
        });

        // Keyboard
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('active')) {
                close();
            }
        });
    }

    // Open quick view
    function open(product) {
        createModal();

        const {
            id = '',
            name = 'Produto',
            price = '0€',
            originalPrice = null,
            image = '',
            images = [image],
            badge = '',
            stock = 'Em stock',
            rating = 0,
            reviewCount = 0,
            description = '',
            variants = [],
            url = '#'
        } = product;

        // Populate content
        modal.querySelector('.quick-view-title').textContent = name;
        modal.querySelector('.quick-view-main-image img').src = images[0] || image;
        
        // Badge
        const badgeEl = modal.querySelector('.quick-view-badge');
        badgeEl.innerHTML = badge ? `<span>${badge}</span>` : '';

        // Price
        modal.querySelector('.quick-view-price').innerHTML = originalPrice 
            ? `${price} <span class="original">${originalPrice}</span>`
            : price;

        // Stock
        const stockEl = modal.querySelector('.quick-view-stock');
        stockEl.textContent = stock;
        stockEl.className = 'quick-view-stock';
        if (stock.toLowerCase().includes('stock')) {
            stockEl.classList.add('in-stock');
        } else if (stock.toLowerCase().includes('últim')) {
            stockEl.classList.add('low-stock');
        } else if (stock.toLowerCase().includes('esgotado')) {
            stockEl.classList.add('out-of-stock');
        }

        // Rating
        modal.querySelector('.quick-view-rating').innerHTML = rating > 0 
            ? `<span class="stars">${'★'.repeat(Math.round(rating))}${'☆'.repeat(5 - Math.round(rating))}</span>
               <span class="count">(${reviewCount} avaliações)</span>`
            : '';

        // Description
        modal.querySelector('.quick-view-description').textContent = description;

        // Thumbnails
        const thumbsContainer = modal.querySelector('.quick-view-thumbnails');
        thumbsContainer.innerHTML = images.map((src, i) => `
            <div class="quick-view-thumb ${i === 0 ? 'active' : ''}" data-src="${src}">
                <img src="${src}" alt="">
            </div>
        `).join('');

        thumbsContainer.querySelectorAll('.quick-view-thumb').forEach(thumb => {
            thumb.addEventListener('click', () => {
                modal.querySelector('.quick-view-main-image img').src = thumb.dataset.src;
                thumbsContainer.querySelectorAll('.quick-view-thumb').forEach(t => t.classList.remove('active'));
                thumb.classList.add('active');
            });
        });

        // Variants
        const variantsContainer = modal.querySelector('.quick-view-variants');
        variantsContainer.innerHTML = variants.map((v, i) => `
            <div class="quick-view-variant ${i === 0 ? 'active' : ''}" data-variant="${v.id || i}">
                <img src="${v.image || v}" alt="">
            </div>
        `).join('');

        // Link
        modal.querySelector('.quick-view-link').href = url;

        // Add to cart
        const addCartBtn = modal.querySelector('.quick-view-add-cart');
        addCartBtn.onclick = () => {
            const quantity = parseInt(modal.querySelector('.quantity-input').value) || 1;
            if (window.MauserCart) {
                MauserCart.addItem({ id, name, price, image: images[0] || image }, quantity);
            }
            close();
        };

        // Wishlist
        const wishlistBtn = modal.querySelector('.quick-view-wishlist');
        if (window.MauserWishlist) {
            wishlistBtn.classList.toggle('active', MauserWishlist.hasItem(id));
        }
        wishlistBtn.onclick = () => {
            if (window.MauserWishlist) {
                const added = MauserWishlist.toggleItem({ id, name, price, image: images[0] || image });
                wishlistBtn.classList.toggle('active', added);
            }
        };

        // Reset quantity
        modal.querySelector('.quantity-input').value = 1;

        // Show modal
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    // Close quick view
    function close() {
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    // Initialize quick view buttons
    function init() {
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-quick-view]');
            if (!btn) return;

            e.preventDefault();
            e.stopPropagation();

            const card = btn.closest('.product-card, .chargers-product-card, [data-product]');
            if (!card) return;

            // Extract product data from card
            const product = {
                id: card.dataset.productId || card.dataset.id || Date.now().toString(),
                name: card.querySelector('.product-name, .chargers-product-name, h3')?.textContent || 'Produto',
                price: card.querySelector('.product-price, .chargers-product-price')?.textContent || '0€',
                image: card.querySelector('.product-image img, .chargers-product-image img, img')?.src || '',
                badge: card.querySelector('.shipping-badge, .chargers-shipping-badge')?.textContent || '',
                stock: card.querySelector('.stock-status, .chargers-stock-status')?.textContent || 'Em stock'
            };

            open(product);
        });

        console.log('👁️ Quick View initialized');
    }

    // Initialize on DOM ready
    if (window.Mauser) {
        Mauser.ready(init);
    } else {
        document.addEventListener('DOMContentLoaded', init);
    }

    // Public API
    return {
        init,
        open,
        close
    };

})();

// Make globally available
window.MauserQuickView = MauserQuickView;
