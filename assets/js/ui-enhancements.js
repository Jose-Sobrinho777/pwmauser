/**
 * UI Enhancements - Mauser Website
 * Visual improvements and micro-interactions
 */

const MauserUI = (function() {
    'use strict';

    // ============================================
    // RIPPLE EFFECT (Material Design style)
    // ============================================
    function initRippleEffect() {
        const style = document.createElement('style');
        style.textContent = `
            .ripple-effect {
                position: relative;
                overflow: hidden;
            }
            .ripple {
                position: absolute;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.4);
                transform: scale(0);
                animation: ripple-animation 0.6s linear;
                pointer-events: none;
            }
            @keyframes ripple-animation {
                to {
                    transform: scale(4);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);

        document.addEventListener('click', (e) => {
            const btn = e.target.closest('button, .btn, .ripple-effect');
            if (!btn) return;

            const ripple = document.createElement('span');
            ripple.className = 'ripple';
            
            const rect = btn.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
            ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';

            // Only set position if not already absolute or fixed
            const computedPosition = window.getComputedStyle(btn).position;
            if (computedPosition !== 'absolute' && computedPosition !== 'fixed') {
                btn.style.position = 'relative';
            }
            btn.style.overflow = 'hidden';
            btn.appendChild(ripple);

            ripple.addEventListener('animationend', () => ripple.remove());
        });
    }

    // ============================================
    // HOVER CARD EFFECTS
    // ============================================
    function initCardEffects() {
        const style = document.createElement('style');
        style.textContent = `
            .product-card, .chargers-product-card, .maker-card {
                transition: transform 0.3s ease, box-shadow 0.3s ease;
            }
            .product-card:hover, .chargers-product-card:hover, .maker-card:hover {
                transform: translateY(-8px);
                box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
            }
            .product-card .product-image, .chargers-product-image img {
                transition: transform 0.4s ease;
            }
            .product-card:hover .product-image img,
            .chargers-product-card:hover .chargers-product-image img {
                transform: scale(1.05);
            }
            .product-card .product-image-wrapper,
            .chargers-product-image-container {
                overflow: hidden;
            }
            
            /* Quick actions on hover */
            .product-quick-actions {
                position: absolute;
                bottom: 10px;
                left: 50%;
                transform: translateX(-50%) translateY(20px);
                opacity: 0;
                transition: all 0.3s ease;
                display: flex;
                gap: 8px;
            }
            .product-card:hover .product-quick-actions {
                opacity: 1;
                transform: translateX(-50%) translateY(0);
            }
            .quick-action-btn {
                width: 36px;
                height: 36px;
                border-radius: 50%;
                background: white;
                border: none;
                box-shadow: 0 2px 8px rgba(0,0,0,0.15);
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.2s ease;
            }
            .quick-action-btn:hover {
                background: #F1352B;
                color: white;
                transform: scale(1.1);
            }
            .quick-action-btn svg {
                width: 18px;
                height: 18px;
            }
        `;
        document.head.appendChild(style);
    }

    // ============================================
    // SKELETON LOADING
    // ============================================
    function initSkeletonLoading() {
        const style = document.createElement('style');
        style.textContent = `
            .skeleton {
                background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
                background-size: 200% 100%;
                animation: skeleton-loading 1.5s infinite;
                border-radius: 4px;
            }
            @keyframes skeleton-loading {
                0% { background-position: 200% 0; }
                100% { background-position: -200% 0; }
            }
            .skeleton-card {
                padding: 16px;
                border-radius: 8px;
                background: white;
                box-shadow: 0 2px 8px rgba(0,0,0,0.08);
            }
            .skeleton-image {
                width: 100%;
                height: 180px;
                margin-bottom: 12px;
            }
            .skeleton-text {
                height: 16px;
                margin-bottom: 8px;
            }
            .skeleton-text.short {
                width: 60%;
            }
            .skeleton-text.price {
                width: 40%;
                height: 24px;
            }
        `;
        document.head.appendChild(style);
    }

    // Create skeleton card HTML
    function createSkeletonCard() {
        return `
            <div class="skeleton-card">
                <div class="skeleton skeleton-image"></div>
                <div class="skeleton skeleton-text"></div>
                <div class="skeleton skeleton-text short"></div>
                <div class="skeleton skeleton-text price"></div>
            </div>
        `;
    }

    // ============================================
    // IMAGE ZOOM ON HOVER
    // ============================================
    function initImageZoom() {
        document.querySelectorAll('.product-image-wrapper, .main-image-container').forEach(container => {
            const img = container.querySelector('img');
            if (!img) return;

            container.style.overflow = 'hidden';
            container.style.cursor = 'zoom-in';

            container.addEventListener('mousemove', (e) => {
                const rect = container.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width) * 100;
                const y = ((e.clientY - rect.top) / rect.height) * 100;
                
                img.style.transformOrigin = `${x}% ${y}%`;
                img.style.transform = 'scale(1.5)';
            });

            container.addEventListener('mouseleave', () => {
                img.style.transform = 'scale(1)';
            });
        });
    }

    // ============================================
    // STICKY HEADER ON SCROLL
    // ============================================
    function initStickyHeader() {
        const header = document.querySelector('header');
        if (!header) return;

        const style = document.createElement('style');
        style.textContent = `
            header {
                transition: transform 0.3s ease, box-shadow 0.3s ease;
            }
            header.header-hidden {
                transform: translateY(-100%);
            }
            header.header-scrolled {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                z-index: 1000;
                box-shadow: 0 2px 20px rgba(0,0,0,0.1);
            }
            body.has-fixed-header {
                padding-top: var(--header-height, 140px);
            }
        `;
        document.head.appendChild(style);

        let lastScroll = 0;
        const headerHeight = header.offsetHeight;
        document.documentElement.style.setProperty('--header-height', headerHeight + 'px');

        window.addEventListener('scroll', () => {
            const currentScroll = window.pageYOffset;

            if (currentScroll > headerHeight) {
                header.classList.add('header-scrolled');
                document.body.classList.add('has-fixed-header');

                if (currentScroll > lastScroll && currentScroll > 200) {
                    header.classList.add('header-hidden');
                } else {
                    header.classList.remove('header-hidden');
                }
            } else {
                header.classList.remove('header-scrolled', 'header-hidden');
                document.body.classList.remove('has-fixed-header');
            }

            lastScroll = currentScroll;
        });
    }

    // ============================================
    // TOOLTIP SYSTEM
    // ============================================
    function initTooltips() {
        const style = document.createElement('style');
        style.textContent = `
            [data-tooltip] {
                position: relative;
            }
            [data-tooltip]::after {
                content: attr(data-tooltip);
                position: absolute;
                bottom: 100%;
                left: 50%;
                transform: translateX(-50%) translateY(-5px);
                padding: 6px 12px;
                background: #333;
                color: white;
                font-size: 12px;
                border-radius: 4px;
                white-space: nowrap;
                opacity: 0;
                visibility: hidden;
                transition: all 0.2s ease;
                pointer-events: none;
                z-index: 1000;
            }
            [data-tooltip]::before {
                content: '';
                position: absolute;
                bottom: 100%;
                left: 50%;
                transform: translateX(-50%);
                border: 6px solid transparent;
                border-top-color: #333;
                opacity: 0;
                visibility: hidden;
                transition: all 0.2s ease;
            }
            [data-tooltip]:hover::after,
            [data-tooltip]:hover::before {
                opacity: 1;
                visibility: visible;
            }
        `;
        document.head.appendChild(style);
    }

    // ============================================
    // QUANTITY SELECTOR
    // ============================================
    function initQuantitySelectors() {
        const style = document.createElement('style');
        style.textContent = `
            .quantity-selector {
                display: inline-flex;
                align-items: center;
                border: 1px solid #ddd;
                border-radius: 6px;
                overflow: hidden;
            }
            .quantity-btn {
                width: 36px;
                height: 36px;
                border: none;
                background: #f5f5f5;
                cursor: pointer;
                font-size: 18px;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: background 0.2s;
            }
            .quantity-btn:hover {
                background: #e0e0e0;
            }
            .quantity-btn:disabled {
                opacity: 0.5;
                cursor: not-allowed;
            }
            .quantity-input {
                width: 50px;
                height: 36px;
                border: none;
                text-align: center;
                font-size: 14px;
                font-weight: 600;
                -moz-appearance: textfield;
            }
            .quantity-input::-webkit-outer-spin-button,
            .quantity-input::-webkit-inner-spin-button {
                -webkit-appearance: none;
                margin: 0;
            }
        `;
        document.head.appendChild(style);

        // Bind events for quantity selectors
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('.quantity-btn');
            if (!btn) return;

            const container = btn.closest('.quantity-selector');
            const input = container.querySelector('.quantity-input');
            const min = parseInt(input.min) || 1;
            const max = parseInt(input.max) || 999;
            let value = parseInt(input.value) || 1;

            if (btn.classList.contains('quantity-minus')) {
                value = Math.max(min, value - 1);
            } else if (btn.classList.contains('quantity-plus')) {
                value = Math.min(max, value + 1);
            }

            input.value = value;
            input.dispatchEvent(new Event('change', { bubbles: true }));
        });
    }

    // Create quantity selector HTML
    function createQuantitySelector(value = 1, min = 1, max = 99) {
        return `
            <div class="quantity-selector">
                <button type="button" class="quantity-btn quantity-minus" ${value <= min ? 'disabled' : ''}>−</button>
                <input type="number" class="quantity-input" value="${value}" min="${min}" max="${max}">
                <button type="button" class="quantity-btn quantity-plus" ${value >= max ? 'disabled' : ''}>+</button>
            </div>
        `;
    }

    // ============================================
    // PRICE ANIMATION
    // ============================================
    function animatePrice(element, targetValue, duration = 500) {
        const startValue = parseFloat(element.textContent.replace(/[^\d.,]/g, '').replace(',', '.')) || 0;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const currentValue = startValue + (targetValue - startValue) * easeOut;

            element.textContent = new Intl.NumberFormat('pt-PT', {
                style: 'currency',
                currency: 'EUR'
            }).format(currentValue);

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }

        requestAnimationFrame(update);
    }

    // ============================================
    // TABS COMPONENT
    // ============================================
    function initTabs() {
        const style = document.createElement('style');
        style.textContent = `
            .mauser-tabs {
                display: flex;
                gap: 0;
                border-bottom: 2px solid #eee;
                margin-bottom: 24px;
            }
            .mauser-tab {
                padding: 12px 24px;
                border: none;
                background: transparent;
                cursor: pointer;
                font-size: 14px;
                font-weight: 600;
                color: #666;
                position: relative;
                transition: color 0.2s;
            }
            .mauser-tab:hover {
                color: #333;
            }
            .mauser-tab.active {
                color: #F1352B;
            }
            .mauser-tab::after {
                content: '';
                position: absolute;
                bottom: -2px;
                left: 0;
                right: 0;
                height: 2px;
                background: #F1352B;
                transform: scaleX(0);
                transition: transform 0.3s ease;
            }
            .mauser-tab.active::after {
                transform: scaleX(1);
            }
            .mauser-tab-content {
                display: none;
                animation: fadeIn 0.3s ease;
            }
            .mauser-tab-content.active {
                display: block;
            }
            @keyframes fadeIn {
                from { opacity: 0; transform: translateY(10px); }
                to { opacity: 1; transform: translateY(0); }
            }
        `;
        document.head.appendChild(style);

        document.addEventListener('click', (e) => {
            const tab = e.target.closest('.mauser-tab');
            if (!tab) return;

            const tabsContainer = tab.closest('.mauser-tabs');
            const contentContainer = tabsContainer?.nextElementSibling;
            const tabId = tab.dataset.tab;

            // Update tab buttons
            tabsContainer.querySelectorAll('.mauser-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Update content
            if (contentContainer) {
                contentContainer.querySelectorAll('.mauser-tab-content').forEach(c => c.classList.remove('active'));
                const targetContent = contentContainer.querySelector(`[data-tab-content="${tabId}"]`);
                if (targetContent) targetContent.classList.add('active');
            }
        });
    }

    // ============================================
    // NOTIFICATION BADGE
    // ============================================
    function updateBadge(selector, count) {
        const elements = document.querySelectorAll(selector);
        elements.forEach(el => {
            let badge = el.querySelector('.notification-badge');
            
            if (count > 0) {
                if (!badge) {
                    badge = document.createElement('span');
                    badge.className = 'notification-badge';
                    badge.style.cssText = `
                        position: absolute;
                        top: -5px;
                        right: -5px;
                        background: #F1352B;
                        color: white;
                        font-size: 10px;
                        font-weight: 700;
                        min-width: 18px;
                        height: 18px;
                        border-radius: 9px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        padding: 0 4px;
                    `;
                    el.style.position = 'relative';
                    el.appendChild(badge);
                }
                badge.textContent = count > 99 ? '99+' : count;
                badge.style.animation = 'badgePop 0.3s ease';
            } else if (badge) {
                badge.remove();
            }
        });
    }

    // ============================================
    // PARALLAX EFFECT
    // ============================================
    function initParallax() {
        const parallaxElements = document.querySelectorAll('[data-parallax]');
        if (!parallaxElements.length) return;

        window.addEventListener('scroll', () => {
            const scrollY = window.pageYOffset;

            parallaxElements.forEach(el => {
                const speed = parseFloat(el.dataset.parallax) || 0.5;
                const offset = scrollY * speed;
                el.style.transform = `translateY(${offset}px)`;
            });
        });
    }

    // ============================================
    // PROGRESS BAR FOR SCROLL
    // ============================================
    function initScrollProgress() {
        const progressBar = document.createElement('div');
        progressBar.className = 'scroll-progress';
        progressBar.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            height: 3px;
            background: linear-gradient(90deg, #F1352B, #ff6b6b);
            z-index: 9999;
            transition: width 0.1s ease;
            width: 0%;
        `;
        document.body.appendChild(progressBar);

        window.addEventListener('scroll', () => {
            const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrolled = (window.pageYOffset / scrollHeight) * 100;
            progressBar.style.width = scrolled + '%';
        });
    }

    // ============================================
    // DARK MODE TOGGLE (Optional)
    // ============================================
    function initDarkMode() {
        const style = document.createElement('style');
        style.textContent = `
            .dark-mode-toggle {
                position: fixed;
                bottom: 80px;
                right: 20px;
                width: 50px;
                height: 50px;
                border-radius: 50%;
                background: #333;
                color: white;
                border: none;
                cursor: pointer;
                z-index: 1000;
                box-shadow: 0 4px 12px rgba(0,0,0,0.2);
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.3s ease;
            }
            .dark-mode-toggle:hover {
                transform: scale(1.1);
            }
            body.dark-mode {
                --bg-color: #1a1a1a;
                --text-color: #fff;
                --card-bg: #2d2d2d;
                background: var(--bg-color);
                color: var(--text-color);
            }
            body.dark-mode .product-card,
            body.dark-mode .chargers-product-card {
                background: var(--card-bg);
                color: var(--text-color);
            }
        `;
        document.head.appendChild(style);

        // Toggle can be enabled by adding button to page
        const isDark = Mauser.storage.get('darkMode', false);
        if (isDark) document.body.classList.add('dark-mode');
    }

    function toggleDarkMode() {
        document.body.classList.toggle('dark-mode');
        Mauser.storage.set('darkMode', document.body.classList.contains('dark-mode'));
    }

    // ============================================
    // INITIALIZATION
    // ============================================
    function init() {
        initRippleEffect();
        initCardEffects();
        initSkeletonLoading();
        initStickyHeader();
        initTooltips();
        initQuantitySelectors();
        initTabs();
        initScrollProgress();
        
        console.log('✨ UI Enhancements loaded');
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
        createSkeletonCard,
        createQuantitySelector,
        animatePrice,
        updateBadge,
        initImageZoom,
        initParallax,
        initDarkMode,
        toggleDarkMode
    };

})();

// Make globally available
window.MauserUI = MauserUI;
