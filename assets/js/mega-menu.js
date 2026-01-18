/**
 * Mega Menu - Mauser Website
 * Enhanced dropdown navigation with product previews
 */

const MauserMegaMenu = (function() {
    'use strict';

    const config = {
        hoverDelay: 200,
        animationDuration: 300
    };

    let timeout = null;

    // Create mega menu styles
    function injectStyles() {
        if (document.getElementById('mega-menu-styles')) return;

        const style = document.createElement('style');
        style.id = 'mega-menu-styles';
        style.textContent = `
            /* Mega Menu Container */
            .mega-menu-wrapper {
                position: relative;
            }
            .mega-menu {
                position: absolute;
                top: 100%;
                left: 50%;
                transform: translateX(-50%);
                background: white;
                border-radius: 12px;
                box-shadow: 0 20px 50px rgba(0,0,0,0.15);
                opacity: 0;
                visibility: hidden;
                transform: translateX(-50%) translateY(10px);
                transition: all 0.3s ease;
                z-index: 1000;
                min-width: 700px;
                max-width: 900px;
            }
            .mega-menu.active {
                opacity: 1;
                visibility: visible;
                transform: translateX(-50%) translateY(0);
            }
            .mega-menu::before {
                content: '';
                position: absolute;
                top: -10px;
                left: 50%;
                transform: translateX(-50%);
                border: 10px solid transparent;
                border-bottom-color: white;
            }
            
            /* Mega Menu Content */
            .mega-menu-content {
                display: grid;
                grid-template-columns: 200px 1fr 200px;
                gap: 0;
            }
            
            /* Categories Column */
            .mega-menu-categories {
                padding: 20px;
                background: #f9f9f9;
                border-radius: 12px 0 0 12px;
            }
            .mega-menu-categories h4 {
                font-size: 12px;
                font-weight: 600;
                text-transform: uppercase;
                color: #999;
                margin: 0 0 15px 0;
                letter-spacing: 0.5px;
            }
            .mega-menu-categories ul {
                list-style: none;
                padding: 0;
                margin: 0;
            }
            .mega-menu-categories li {
                margin-bottom: 2px;
            }
            .mega-menu-categories a {
                display: flex;
                align-items: center;
                gap: 10px;
                padding: 10px 12px;
                color: #333;
                text-decoration: none;
                border-radius: 6px;
                transition: all 0.2s;
                font-size: 14px;
            }
            .mega-menu-categories a:hover {
                background: #F1352B;
                color: white;
            }
            .mega-menu-categories a i {
                width: 20px;
                text-align: center;
            }
            
            /* Products Column */
            .mega-menu-products {
                padding: 20px;
                border-left: 1px solid #eee;
                border-right: 1px solid #eee;
            }
            .mega-menu-products h4 {
                font-size: 14px;
                font-weight: 600;
                color: #333;
                margin: 0 0 15px 0;
                display: flex;
                align-items: center;
                gap: 8px;
            }
            .mega-menu-products h4::after {
                content: '';
                flex: 1;
                height: 1px;
                background: #eee;
            }
            .mega-menu-product-grid {
                display: grid;
                grid-template-columns: repeat(2, 1fr);
                gap: 15px;
            }
            .mega-menu-product {
                display: flex;
                gap: 12px;
                padding: 10px;
                border-radius: 8px;
                transition: all 0.2s;
                text-decoration: none;
                color: inherit;
            }
            .mega-menu-product:hover {
                background: #f5f5f5;
            }
            .mega-menu-product-img {
                width: 60px;
                height: 60px;
                border-radius: 8px;
                object-fit: contain;
                background: #f9f9f9;
            }
            .mega-menu-product-info {
                flex: 1;
                min-width: 0;
            }
            .mega-menu-product-name {
                font-size: 13px;
                font-weight: 500;
                color: #333;
                margin: 0 0 4px 0;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            .mega-menu-product-price {
                font-size: 14px;
                font-weight: 700;
                color: #F1352B;
            }
            
            /* Featured Column */
            .mega-menu-featured {
                padding: 20px;
                background: linear-gradient(135deg, #F1352B 0%, #ff6b61 100%);
                border-radius: 0 12px 12px 0;
                color: white;
            }
            .mega-menu-featured h4 {
                font-size: 14px;
                font-weight: 600;
                margin: 0 0 15px 0;
            }
            .mega-menu-featured-item {
                display: block;
                text-decoration: none;
                color: white;
                padding: 15px;
                background: rgba(255,255,255,0.15);
                border-radius: 8px;
                margin-bottom: 10px;
                transition: all 0.2s;
            }
            .mega-menu-featured-item:hover {
                background: rgba(255,255,255,0.25);
                transform: translateX(5px);
            }
            .mega-menu-featured-item strong {
                display: block;
                font-size: 13px;
                margin-bottom: 4px;
            }
            .mega-menu-featured-item span {
                font-size: 12px;
                opacity: 0.9;
            }
            .mega-menu-view-all {
                display: inline-block;
                margin-top: 10px;
                padding: 10px 20px;
                background: white;
                color: #F1352B;
                border-radius: 6px;
                text-decoration: none;
                font-size: 13px;
                font-weight: 600;
                transition: all 0.2s;
            }
            .mega-menu-view-all:hover {
                transform: translateY(-2px);
                box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            }

            /* Mobile Responsive */
            @media (max-width: 992px) {
                .mega-menu {
                    min-width: 100%;
                    left: 0;
                    transform: none;
                    border-radius: 0;
                }
                .mega-menu.active {
                    transform: none;
                }
                .mega-menu-content {
                    grid-template-columns: 1fr;
                }
                .mega-menu-categories {
                    border-radius: 0;
                }
                .mega-menu-featured {
                    border-radius: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }

    // Create mega menu structure
    function createMegaMenu(trigger, data) {
        const menu = document.createElement('div');
        menu.className = 'mega-menu';
        
        menu.innerHTML = `
            <div class="mega-menu-content">
                <div class="mega-menu-categories">
                    <h4>${data.categoriesTitle || 'Categorias'}</h4>
                    <ul>
                        ${(data.categories || []).map(cat => `
                            <li>
                                <a href="${cat.url || '#'}">
                                    <i class="${cat.icon || 'fas fa-circle'}"></i>
                                    ${cat.name}
                                </a>
                            </li>
                        `).join('')}
                    </ul>
                </div>
                <div class="mega-menu-products">
                    <h4>${data.productsTitle || 'Produtos Populares'}</h4>
                    <div class="mega-menu-product-grid">
                        ${(data.products || []).map(prod => `
                            <a href="${prod.url || '#'}" class="mega-menu-product">
                                <img src="${prod.image}" alt="${prod.name}" class="mega-menu-product-img">
                                <div class="mega-menu-product-info">
                                    <h5 class="mega-menu-product-name">${prod.name}</h5>
                                    <div class="mega-menu-product-price">${prod.price}</div>
                                </div>
                            </a>
                        `).join('')}
                    </div>
                </div>
                <div class="mega-menu-featured">
                    <h4>${data.featuredTitle || 'Destaques'}</h4>
                    ${(data.featured || []).map(feat => `
                        <a href="${feat.url || '#'}" class="mega-menu-featured-item">
                            <strong>${feat.title}</strong>
                            <span>${feat.description || ''}</span>
                        </a>
                    `).join('')}
                    <a href="${data.viewAllUrl || '#'}" class="mega-menu-view-all">
                        Ver Todos →
                    </a>
                </div>
            </div>
        `;

        return menu;
    }

    // Show mega menu
    function show(menu) {
        clearTimeout(timeout);
        menu.classList.add('active');
    }

    // Hide mega menu
    function hide(menu) {
        clearTimeout(timeout);
        timeout = setTimeout(() => {
            menu.classList.remove('active');
        }, config.hoverDelay);
    }

    // Initialize a mega menu
    function init(selector, data) {
        injectStyles();

        const triggers = document.querySelectorAll(selector);
        
        triggers.forEach(trigger => {
            // Wrap trigger if needed
            if (!trigger.parentElement.classList.contains('mega-menu-wrapper')) {
                const wrapper = document.createElement('div');
                wrapper.className = 'mega-menu-wrapper';
                trigger.parentNode.insertBefore(wrapper, trigger);
                wrapper.appendChild(trigger);
            }

            const wrapper = trigger.parentElement;
            const menu = createMegaMenu(trigger, data);
            wrapper.appendChild(menu);

            // Hover events
            wrapper.addEventListener('mouseenter', () => show(menu));
            wrapper.addEventListener('mouseleave', () => hide(menu));

            // Touch support
            trigger.addEventListener('click', (e) => {
                if (window.innerWidth <= 992) {
                    e.preventDefault();
                    menu.classList.toggle('active');
                }
            });
        });

        console.log('📋 Mega Menu initialized');
    }

    // Initialize from data attributes
    function initFromDOM() {
        injectStyles();

        const triggers = document.querySelectorAll('[data-mega-menu]');
        
        triggers.forEach(trigger => {
            const dataAttr = trigger.dataset.megaMenu;
            
            try {
                const data = JSON.parse(dataAttr);
                init(`[data-mega-menu='${dataAttr}']`, data);
            } catch (e) {
                // If not JSON, look for a script tag with the data
                const script = document.getElementById(dataAttr);
                if (script) {
                    try {
                        const data = JSON.parse(script.textContent);
                        
                        // Wrap trigger
                        if (!trigger.parentElement.classList.contains('mega-menu-wrapper')) {
                            const wrapper = document.createElement('div');
                            wrapper.className = 'mega-menu-wrapper';
                            trigger.parentNode.insertBefore(wrapper, trigger);
                            wrapper.appendChild(trigger);
                        }

                        const wrapper = trigger.parentElement;
                        const menu = createMegaMenu(trigger, data);
                        wrapper.appendChild(menu);

                        wrapper.addEventListener('mouseenter', () => show(menu));
                        wrapper.addEventListener('mouseleave', () => hide(menu));
                    } catch (e2) {
                        console.warn('Mega menu data parse error:', e2);
                    }
                }
            }
        });
    }

    // Auto-init
    if (window.Mauser) {
        Mauser.ready(initFromDOM);
    } else {
        document.addEventListener('DOMContentLoaded', initFromDOM);
    }

    // Public API
    return {
        init,
        initFromDOM
    };

})();

// Make globally available
window.MauserMegaMenu = MauserMegaMenu;
