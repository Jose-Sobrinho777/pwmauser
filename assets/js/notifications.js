/**
 * Notifications System - Mauser Website
 * Toast notifications and push notification support
 */

const MauserNotifications = (function() {
    'use strict';

    const config = {
        position: 'top-right', // top-left, top-right, bottom-left, bottom-right
        maxVisible: 5,
        defaultDuration: 5000,
        animation: 'slide' // slide, fade, bounce
    };

    let container = null;
    let notificationId = 0;

    // Create container
    function createContainer() {
        if (container) return;

        container = document.createElement('div');
        container.className = `notifications-container notifications-${config.position}`;
        document.body.appendChild(container);

        const style = document.createElement('style');
        style.textContent = `
            .notifications-container {
                position: fixed;
                z-index: 99999;
                display: flex;
                flex-direction: column;
                gap: 10px;
                max-width: 400px;
                width: 100%;
                padding: 20px;
                pointer-events: none;
            }
            .notifications-top-right {
                top: 0;
                right: 0;
            }
            .notifications-top-left {
                top: 0;
                left: 0;
            }
            .notifications-bottom-right {
                bottom: 0;
                right: 0;
                flex-direction: column-reverse;
            }
            .notifications-bottom-left {
                bottom: 0;
                left: 0;
                flex-direction: column-reverse;
            }
            
            .notification {
                background: white;
                border-radius: 12px;
                box-shadow: 0 10px 40px rgba(0,0,0,0.15);
                padding: 16px 20px;
                display: flex;
                gap: 15px;
                align-items: flex-start;
                pointer-events: auto;
                overflow: hidden;
                position: relative;
            }
            
            /* Animations */
            .notification.animation-slide {
                animation: notificationSlideIn 0.3s ease forwards;
            }
            .notification.animation-slide.removing {
                animation: notificationSlideOut 0.3s ease forwards;
            }
            .notification.animation-fade {
                animation: fadeIn 0.3s ease forwards;
            }
            .notification.animation-fade.removing {
                animation: fadeOut 0.3s ease forwards;
            }
            .notification.animation-bounce {
                animation: notificationBounce 0.5s ease forwards;
            }
            
            @keyframes notificationSlideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes notificationSlideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
            @keyframes notificationBounce {
                0% { transform: scale(0.5); opacity: 0; }
                50% { transform: scale(1.1); }
                100% { transform: scale(1); opacity: 1; }
            }
            
            /* Left position animations */
            .notifications-top-left .notification.animation-slide,
            .notifications-bottom-left .notification.animation-slide {
                animation-name: notificationSlideInLeft;
            }
            .notifications-top-left .notification.animation-slide.removing,
            .notifications-bottom-left .notification.animation-slide.removing {
                animation-name: notificationSlideOutLeft;
            }
            @keyframes notificationSlideInLeft {
                from { transform: translateX(-100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes notificationSlideOutLeft {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(-100%); opacity: 0; }
            }
            
            /* Icon */
            .notification-icon {
                width: 40px;
                height: 40px;
                border-radius: 10px;
                display: flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
            }
            .notification-icon svg {
                width: 20px;
                height: 20px;
            }
            
            /* Types */
            .notification.success .notification-icon {
                background: #d4edda;
                color: #28a745;
            }
            .notification.error .notification-icon {
                background: #f8d7da;
                color: #dc3545;
            }
            .notification.warning .notification-icon {
                background: #fff3cd;
                color: #ffc107;
            }
            .notification.info .notification-icon {
                background: #cce5ff;
                color: #007bff;
            }
            .notification.promo .notification-icon {
                background: #fee;
                color: #F1352B;
            }
            
            /* Content */
            .notification-content {
                flex: 1;
                min-width: 0;
            }
            .notification-title {
                font-size: 14px;
                font-weight: 600;
                color: #333;
                margin: 0 0 4px 0;
            }
            .notification-message {
                font-size: 13px;
                color: #666;
                line-height: 1.4;
                margin: 0;
            }
            .notification-actions {
                display: flex;
                gap: 10px;
                margin-top: 10px;
            }
            .notification-action {
                padding: 6px 12px;
                border: none;
                border-radius: 6px;
                font-size: 12px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.2s;
            }
            .notification-action-primary {
                background: #F1352B;
                color: white;
            }
            .notification-action-primary:hover {
                background: #d42d26;
            }
            .notification-action-secondary {
                background: #f5f5f5;
                color: #666;
            }
            .notification-action-secondary:hover {
                background: #eee;
            }
            
            /* Close */
            .notification-close {
                position: absolute;
                top: 8px;
                right: 8px;
                width: 24px;
                height: 24px;
                border: none;
                background: transparent;
                color: #999;
                cursor: pointer;
                font-size: 18px;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: color 0.2s;
            }
            .notification-close:hover {
                color: #333;
            }
            
            /* Progress bar */
            .notification-progress {
                position: absolute;
                bottom: 0;
                left: 0;
                height: 3px;
                background: rgba(0,0,0,0.1);
                animation: notificationProgress linear forwards;
            }
            .notification.success .notification-progress { background: #28a745; }
            .notification.error .notification-progress { background: #dc3545; }
            .notification.warning .notification-progress { background: #ffc107; }
            .notification.info .notification-progress { background: #007bff; }
            .notification.promo .notification-progress { background: #F1352B; }
            
            @keyframes notificationProgress {
                from { width: 100%; }
                to { width: 0%; }
            }
            
            /* Product notification */
            .notification-product {
                display: flex;
                gap: 12px;
                margin-top: 10px;
                padding-top: 10px;
                border-top: 1px solid #eee;
            }
            .notification-product-img {
                width: 50px;
                height: 50px;
                border-radius: 8px;
                object-fit: contain;
                background: #f9f9f9;
            }
            .notification-product-info {
                flex: 1;
            }
            .notification-product-name {
                font-size: 13px;
                font-weight: 500;
                color: #333;
            }
            .notification-product-price {
                font-size: 14px;
                font-weight: 700;
                color: #F1352B;
            }
            
            @media (max-width: 480px) {
                .notifications-container {
                    max-width: 100%;
                    padding: 10px;
                }
            }
        `;
        document.head.appendChild(style);
    }

    // Get icon for type
    function getIcon(type) {
        const icons = {
            success: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>',
            error: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>',
            warning: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>',
            info: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>',
            promo: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z"/></svg>'
        };
        return icons[type] || icons.info;
    }

    // Show notification
    function show(options) {
        createContainer();

        const {
            type = 'info',
            title = '',
            message = '',
            duration = config.defaultDuration,
            closable = true,
            actions = [],
            product = null,
            onClick = null
        } = options;

        const id = ++notificationId;
        const el = document.createElement('div');
        el.className = `notification ${type} animation-${config.animation}`;
        el.dataset.id = id;

        let productHtml = '';
        if (product) {
            productHtml = `
                <div class="notification-product">
                    <img src="${product.image}" alt="" class="notification-product-img">
                    <div class="notification-product-info">
                        <div class="notification-product-name">${product.name}</div>
                        <div class="notification-product-price">${product.price}</div>
                    </div>
                </div>
            `;
        }

        let actionsHtml = '';
        if (actions.length > 0) {
            actionsHtml = `
                <div class="notification-actions">
                    ${actions.map((action, i) => `
                        <button class="notification-action ${i === 0 ? 'notification-action-primary' : 'notification-action-secondary'}" 
                                data-action="${i}">${action.label}</button>
                    `).join('')}
                </div>
            `;
        }

        el.innerHTML = `
            <div class="notification-icon">${getIcon(type)}</div>
            <div class="notification-content">
                ${title ? `<h4 class="notification-title">${title}</h4>` : ''}
                <p class="notification-message">${message}</p>
                ${productHtml}
                ${actionsHtml}
            </div>
            ${closable ? '<button class="notification-close">&times;</button>' : ''}
            ${duration > 0 ? `<div class="notification-progress" style="animation-duration: ${duration}ms"></div>` : ''}
        `;

        // Event handlers
        if (closable) {
            el.querySelector('.notification-close').addEventListener('click', () => remove(id));
        }

        if (onClick) {
            el.style.cursor = 'pointer';
            el.addEventListener('click', (e) => {
                if (!e.target.closest('.notification-close, .notification-action')) {
                    onClick();
                    remove(id);
                }
            });
        }

        actions.forEach((action, i) => {
            const btn = el.querySelector(`[data-action="${i}"]`);
            if (btn && action.onClick) {
                btn.addEventListener('click', () => {
                    action.onClick();
                    remove(id);
                });
            }
        });

        // Limit visible notifications
        while (container.children.length >= config.maxVisible) {
            const oldest = container.firstChild;
            if (oldest) {
                remove(parseInt(oldest.dataset.id));
            }
        }

        // Add to container
        if (config.position.includes('bottom')) {
            container.insertBefore(el, container.firstChild);
        } else {
            container.appendChild(el);
        }

        // Auto remove
        if (duration > 0) {
            setTimeout(() => remove(id), duration);
        }

        return id;
    }

    // Remove notification
    function remove(id) {
        const el = container?.querySelector(`[data-id="${id}"]`);
        if (el) {
            el.classList.add('removing');
            setTimeout(() => el.remove(), 300);
        }
    }

    // Shorthand methods
    function success(message, options = {}) {
        return show({ ...options, type: 'success', message });
    }

    function error(message, options = {}) {
        return show({ ...options, type: 'error', message });
    }

    function warning(message, options = {}) {
        return show({ ...options, type: 'warning', message });
    }

    function info(message, options = {}) {
        return show({ ...options, type: 'info', message });
    }

    // Product added notification
    function productAdded(product, action = 'carrinho') {
        return show({
            type: 'success',
            title: `Adicionado ao ${action}`,
            message: '',
            product,
            actions: [
                {
                    label: action === 'carrinho' ? 'Ver Carrinho' : 'Ver Favoritos',
                    onClick: () => {
                        if (action === 'carrinho' && window.MauserCart) {
                            MauserCart.openPreview();
                        } else if (window.MauserWishlist) {
                            MauserWishlist.open();
                        }
                    }
                }
            ]
        });
    }

    // Promo notification
    function promo(title, message, options = {}) {
        return show({
            type: 'promo',
            title,
            message,
            duration: 10000,
            ...options
        });
    }

    // Set position
    function setPosition(position) {
        config.position = position;
        if (container) {
            container.className = `notifications-container notifications-${position}`;
        }
    }

    // Clear all
    function clearAll() {
        if (container) {
            Array.from(container.children).forEach(el => {
                remove(parseInt(el.dataset.id));
            });
        }
    }

    // Initialize
    function init() {
        createContainer();
        console.log('🔔 Notifications initialized');
    }

    // Auto-init
    if (window.Mauser) {
        Mauser.ready(init);
    } else {
        document.addEventListener('DOMContentLoaded', init);
    }

    // Public API
    return {
        init,
        show,
        remove,
        success,
        error,
        warning,
        info,
        promo,
        productAdded,
        setPosition,
        clearAll
    };

})();

// Make globally available
window.MauserNotifications = MauserNotifications;
