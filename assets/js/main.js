/**
 * Main JavaScript - Mauser Website
 * Core utilities and global functionality
 * Compatible with Mustache templating
 */

const Mauser = (function() {
    'use strict';

    // Configuration
    const config = {
        apiBaseUrl: 'https://pwmauserjoselauradiogo.infinityfree.me/api',
        animationDuration: 300,
        debounceDelay: 250,
        toastDuration: 3000
    };

    // Utility functions
    const utils = {
        /**
         * Debounce function to limit rate of function calls
         */
        debounce(func, wait = config.debounceDelay) {
            let timeout;
            return function executedFunction(...args) {
                const later = () => {
                    clearTimeout(timeout);
                    func(...args);
                };
                clearTimeout(timeout);
                timeout = setTimeout(later, wait);
            };
        },

        /**
         * Throttle function calls
         */
        throttle(func, limit = 100) {
            let inThrottle;
            return function(...args) {
                if (!inThrottle) {
                    func.apply(this, args);
                    inThrottle = true;
                    setTimeout(() => inThrottle = false, limit);
                }
            };
        },

        /**
         * Escape HTML to prevent XSS
         */
        escapeHtml(str) {
            const div = document.createElement('div');
            div.textContent = str;
            return div.innerHTML;
        },

        /**
         * Format price in EUR
         */
        formatPrice(price) {
            return new Intl.NumberFormat('pt-PT', {
                style: 'currency',
                currency: 'EUR'
            }).format(price);
        },

        /**
         * Format date to Portuguese locale
         */
        formatDate(date) {
            return new Intl.DateTimeFormat('pt-PT', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            }).format(new Date(date));
        },

        /**
         * Generate unique ID
         */
        generateId() {
            return 'id_' + Math.random().toString(36).substr(2, 9);
        },

        /**
         * Check if element is in viewport
         */
        isInViewport(element) {
            const rect = element.getBoundingClientRect();
            return (
                rect.top >= 0 &&
                rect.left >= 0 &&
                rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
                rect.right <= (window.innerWidth || document.documentElement.clientWidth)
            );
        },

        /**
         * Smooth scroll to element
         */
        scrollTo(element, offset = 0) {
            const top = element.getBoundingClientRect().top + window.pageYOffset - offset;
            window.scrollTo({
                top: top,
                behavior: 'smooth'
            });
        }
    };

    // Toast notifications
    const toast = {
        container: null,

        init() {
            if (!this.container) {
                this.container = document.createElement('div');
                this.container.className = 'mauser-toast-container';
                this.container.style.cssText = `
                    position: fixed;
                    bottom: 20px;
                    right: 20px;
                    z-index: 9999;
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                `;
                document.body.appendChild(this.container);
            }
        },

        show(message, type = 'info', duration = config.toastDuration) {
            this.init();

            const toastEl = document.createElement('div');
            toastEl.className = `mauser-toast mauser-toast-${type}`;
            
            const colors = {
                success: '#28a745',
                error: '#dc3545',
                warning: '#ffc107',
                info: '#17a2b8'
            };

            const icons = {
                success: '✓',
                error: '✕',
                warning: '⚠',
                info: 'ℹ'
            };

            toastEl.style.cssText = `
                background: ${colors[type] || colors.info};
                color: white;
                padding: 12px 20px;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                display: flex;
                align-items: center;
                gap: 10px;
                animation: slideIn 0.3s ease;
                min-width: 250px;
                font-family: 'Lato', sans-serif;
            `;

            toastEl.innerHTML = `
                <span style="font-size: 18px;">${icons[type] || icons.info}</span>
                <span>${utils.escapeHtml(message)}</span>
            `;

            this.container.appendChild(toastEl);

            setTimeout(() => {
                toastEl.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => toastEl.remove(), 300);
            }, duration);
        },

        success(message) { this.show(message, 'success'); },
        error(message) { this.show(message, 'error'); },
        warning(message) { this.show(message, 'warning'); },
        info(message) { this.show(message, 'info'); }
    };

    // Loading indicator
    const loader = {
        element: null,

        show(container = document.body) {
            this.element = document.createElement('div');
            this.element.className = 'mauser-loader';
            this.element.innerHTML = `
                <div class="mauser-loader-spinner">
                    <svg viewBox="0 0 50 50">
                        <circle cx="25" cy="25" r="20" fill="none" stroke="#F1352B" stroke-width="4" stroke-linecap="round">
                            <animate attributeName="stroke-dasharray" from="1,150" to="90,150" dur="1.5s" repeatCount="indefinite"/>
                            <animate attributeName="stroke-dashoffset" from="0" to="-35" dur="1.5s" repeatCount="indefinite"/>
                        </circle>
                    </svg>
                </div>
            `;
            this.element.style.cssText = `
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(255,255,255,0.8);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 100;
            `;
            
            container.style.position = 'relative';
            container.appendChild(this.element);
        },

        hide() {
            if (this.element) {
                this.element.remove();
                this.element = null;
            }
        }
    };

    // Modal system
    const modal = {
        element: null,

        open(content, options = {}) {
            const { title = '', size = 'medium', onClose = null } = options;

            this.element = document.createElement('div');
            this.element.className = 'mauser-modal';
            this.element.innerHTML = `
                <div class="mauser-modal-overlay"></div>
                <div class="mauser-modal-container mauser-modal-${size}">
                    ${title ? `<div class="mauser-modal-header">
                        <h3>${utils.escapeHtml(title)}</h3>
                        <button class="mauser-modal-close">&times;</button>
                    </div>` : '<button class="mauser-modal-close mauser-modal-close-floating">&times;</button>'}
                    <div class="mauser-modal-content">${content}</div>
                </div>
            `;

            // Styles
            this.element.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: 10000;
                display: flex;
                justify-content: center;
                align-items: center;
            `;

            const overlay = this.element.querySelector('.mauser-modal-overlay');
            overlay.style.cssText = `
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.5);
            `;

            const container = this.element.querySelector('.mauser-modal-container');
            const sizes = { small: '400px', medium: '600px', large: '900px' };
            container.style.cssText = `
                background: white;
                border-radius: 12px;
                max-width: ${sizes[size] || sizes.medium};
                width: 90%;
                max-height: 90vh;
                overflow: auto;
                position: relative;
                animation: modalIn 0.3s ease;
            `;

            document.body.appendChild(this.element);
            document.body.style.overflow = 'hidden';

            // Close handlers
            const closeModal = () => {
                if (onClose) onClose();
                this.close();
            };

            overlay.addEventListener('click', closeModal);
            this.element.querySelectorAll('.mauser-modal-close').forEach(btn => {
                btn.addEventListener('click', closeModal);
            });

            return this.element;
        },

        close() {
            if (this.element) {
                this.element.remove();
                this.element = null;
                document.body.style.overflow = '';
            }
        }
    };

    // Local storage wrapper
    const storage = {
        set(key, value) {
            try {
                localStorage.setItem(`mauser_${key}`, JSON.stringify(value));
                return true;
            } catch (e) {
                console.warn('LocalStorage not available:', e);
                return false;
            }
        },

        get(key, defaultValue = null) {
            try {
                const item = localStorage.getItem(`mauser_${key}`);
                return item ? JSON.parse(item) : defaultValue;
            } catch (e) {
                return defaultValue;
            }
        },

        remove(key) {
            try {
                localStorage.removeItem(`mauser_${key}`);
            } catch (e) {
                console.warn('Could not remove item:', e);
            }
        }
    };

    // API helper
    const api = {
        async fetch(endpoint, options = {}) {
            const url = endpoint.startsWith('http') ? endpoint : `${config.apiBaseUrl}/${endpoint}`;
            
            try {
                const response = await fetch(url, {
                    headers: {
                        'Content-Type': 'application/json',
                        ...options.headers
                    },
                    ...options
                });

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                return await response.json();
            } catch (error) {
                console.error('API Error:', error);
                throw error;
            }
        },

        get(endpoint) {
            return this.fetch(endpoint, { method: 'GET' });
        },

        post(endpoint, data) {
            return this.fetch(endpoint, {
                method: 'POST',
                body: JSON.stringify(data)
            });
        }
    };

    // Initialize global styles
    function initStyles() {
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
            @keyframes modalIn {
                from { transform: scale(0.9); opacity: 0; }
                to { transform: scale(1); opacity: 1; }
            }
            .mauser-loader-spinner svg {
                width: 50px;
                height: 50px;
            }
            .mauser-modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 16px 20px;
                border-bottom: 1px solid #eee;
            }
            .mauser-modal-header h3 {
                margin: 0;
                font-family: 'Quicksand', sans-serif;
            }
            .mauser-modal-close {
                background: none;
                border: none;
                font-size: 24px;
                cursor: pointer;
                padding: 0 5px;
            }
            .mauser-modal-close-floating {
                position: absolute;
                top: 10px;
                right: 10px;
            }
            .mauser-modal-content {
                padding: 20px;
            }
        `;
        document.head.appendChild(style);
    }

    // DOM Ready handler
    function ready(fn) {
        if (document.readyState !== 'loading') {
            fn();
        } else {
            document.addEventListener('DOMContentLoaded', fn);
        }
    }

    // Initialize
    ready(() => {
        initStyles();
        console.log('🔧 Mauser JS initialized');
    });

    // Public API
    return {
        config,
        utils,
        toast,
        loader,
        modal,
        storage,
        api,
        ready
    };

})();

// Make globally available
window.Mauser = Mauser;
