/**
 * Lazy Loading & Performance - Mauser Website
 * Handles image lazy loading and performance optimizations
 * Compatible with Mustache templating
 */

const MauserLazy = (function() {
    'use strict';

    let observer = null;
    const loadedImages = new Set();

    // Initialize lazy loading
    function init() {
        // Check for native lazy loading support
        if ('loading' in HTMLImageElement.prototype) {
            // Use native lazy loading
            document.querySelectorAll('img[data-src]').forEach(img => {
                img.src = img.dataset.src;
                img.loading = 'lazy';
            });
        } else {
            // Use Intersection Observer fallback
            initObserver();
        }

        // Observe dynamically added images
        observeNewImages();

        console.log('🖼️ Lazy loading initialized');
    }

    // Initialize Intersection Observer
    function initObserver() {
        if (observer) return;

        observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    loadImage(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, {
            rootMargin: '100px 0px',
            threshold: 0.1
        });

        // Observe existing images
        document.querySelectorAll('img[data-src]').forEach(img => {
            observer.observe(img);
        });
    }

    // Load an image
    function loadImage(img) {
        const src = img.dataset.src;
        if (!src || loadedImages.has(src)) return;

        // Create a new image to preload
        const tempImg = new Image();
        
        tempImg.onload = () => {
            img.src = src;
            img.removeAttribute('data-src');
            img.classList.add('lazy-loaded');
            loadedImages.add(src);
            
            // Fade in effect
            img.style.opacity = '0';
            img.style.transition = 'opacity 0.3s ease';
            requestAnimationFrame(() => {
                img.style.opacity = '1';
            });
        };

        tempImg.onerror = () => {
            console.warn('Failed to load image:', src);
            img.classList.add('lazy-error');
            // Show placeholder or hide broken image
            if (img.dataset.placeholder) {
                img.src = img.dataset.placeholder;
            }
        };

        tempImg.src = src;
    }

    // Observe new images added to DOM
    function observeNewImages() {
        const mutationObserver = new MutationObserver((mutations) => {
            mutations.forEach(mutation => {
                mutation.addedNodes.forEach(node => {
                    if (node.nodeType === 1) {
                        // Check if node is an image
                        if (node.tagName === 'IMG' && node.dataset.src) {
                            if (observer) {
                                observer.observe(node);
                            } else {
                                node.src = node.dataset.src;
                                node.loading = 'lazy';
                            }
                        }
                        
                        // Check for images inside the node
                        const images = node.querySelectorAll?.('img[data-src]');
                        images?.forEach(img => {
                            if (observer) {
                                observer.observe(img);
                            } else {
                                img.src = img.dataset.src;
                                img.loading = 'lazy';
                            }
                        });
                    }
                });
            });
        });

        mutationObserver.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    // Preload critical images
    function preload(urls) {
        const links = [];
        
        urls.forEach(url => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.as = 'image';
            link.href = url;
            document.head.appendChild(link);
            links.push(link);
        });

        return links;
    }

    // Load image with promise
    function loadImageAsync(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
        });
    }

    // Initialize on DOM ready
    Mauser.ready(init);

    // Public API
    return {
        init,
        loadImage,
        preload,
        loadImageAsync
    };

})();

/**
 * Scroll Animations - Mauser Website
 * Handles scroll-triggered animations
 */
const MauserAnimate = (function() {
    'use strict';

    let observer = null;
    const defaultOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px',
        once: true
    };

    // Initialize animations
    function init(options = {}) {
        const config = { ...defaultOptions, ...options };

        observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    const animation = el.dataset.animate || 'fade-in';
                    const delay = parseInt(el.dataset.animateDelay) || 0;

                    setTimeout(() => {
                        el.classList.add('animated', animation);
                    }, delay);

                    if (config.once) {
                        observer.unobserve(el);
                    }
                } else if (!config.once) {
                    entry.target.classList.remove('animated');
                }
            });
        }, {
            threshold: config.threshold,
            rootMargin: config.rootMargin
        });

        // Observe elements
        document.querySelectorAll('[data-animate]').forEach(el => {
            el.classList.add('animate-ready');
            observer.observe(el);
        });

        // Add animation styles
        addStyles();

        console.log('✨ Animations initialized');
    }

    // Add CSS styles for animations
    function addStyles() {
        if (document.getElementById('mauser-animate-styles')) return;

        const style = document.createElement('style');
        style.id = 'mauser-animate-styles';
        style.textContent = `
            .animate-ready {
                opacity: 0;
                transform: translateY(20px);
                transition: opacity 0.6s ease, transform 0.6s ease;
            }

            .animate-ready.animated {
                opacity: 1;
                transform: translateY(0);
            }

            .animate-ready.fade-in.animated {
                opacity: 1;
            }

            .animate-ready.slide-up.animated {
                transform: translateY(0);
            }

            .animate-ready.slide-left {
                transform: translateX(-30px);
            }
            .animate-ready.slide-left.animated {
                transform: translateX(0);
            }

            .animate-ready.slide-right {
                transform: translateX(30px);
            }
            .animate-ready.slide-right.animated {
                transform: translateX(0);
            }

            .animate-ready.scale-in {
                transform: scale(0.9);
            }
            .animate-ready.scale-in.animated {
                transform: scale(1);
            }

            .animate-ready.rotate-in {
                transform: rotate(-5deg) scale(0.95);
            }
            .animate-ready.rotate-in.animated {
                transform: rotate(0) scale(1);
            }
        `;
        document.head.appendChild(style);
    }

    // Animate a single element
    function animate(element, animation = 'fade-in', delay = 0) {
        setTimeout(() => {
            element.classList.add('animated', animation);
        }, delay);
    }

    // Initialize on DOM ready
    Mauser.ready(init);

    // Public API
    return {
        init,
        animate
    };

})();

/**
 * Smooth Scroll - Mauser Website
 * Handles smooth scrolling for anchor links
 */
const MauserScroll = (function() {
    'use strict';

    const config = {
        offset: 80, // Header height offset
        duration: 800
    };

    // Initialize smooth scroll
    function init(options = {}) {
        Object.assign(config, options);

        document.addEventListener('click', (e) => {
            const link = e.target.closest('a[href^="#"]');
            if (!link) return;

            const targetId = link.getAttribute('href');
            if (targetId === '#') return;

            const target = document.querySelector(targetId);
            if (!target) return;

            e.preventDefault();
            scrollTo(target);
        });

        console.log('📜 Smooth scroll initialized');
    }

    // Scroll to element
    function scrollTo(element, options = {}) {
        const { offset = config.offset, behavior = 'smooth' } = options;
        
        const targetElement = typeof element === 'string' 
            ? document.querySelector(element) 
            : element;

        if (!targetElement) return;

        const top = targetElement.getBoundingClientRect().top + window.pageYOffset - offset;

        window.scrollTo({
            top,
            behavior
        });
    }

    // Scroll to top
    function scrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    // Back to top button
    function createBackToTop(options = {}) {
        const {
            threshold = 300,
            position = 'bottom-right'
        } = options;

        const btn = document.createElement('button');
        btn.className = 'back-to-top';
        btn.setAttribute('aria-label', 'Voltar ao topo');
        btn.innerHTML = `
            <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                <path d="M12 4l-8 8h5v8h6v-8h5z"/>
            </svg>
        `;

        const positions = {
            'bottom-right': 'bottom: 20px; right: 20px;',
            'bottom-left': 'bottom: 20px; left: 20px;',
            'bottom-center': 'bottom: 20px; left: 50%; transform: translateX(-50%);'
        };

        btn.style.cssText = `
            position: fixed;
            ${positions[position] || positions['bottom-right']}
            width: 50px;
            height: 50px;
            border-radius: 50%;
            background: #F1352B;
            color: white;
            border: none;
            cursor: pointer;
            opacity: 0;
            visibility: hidden;
            transition: opacity 0.3s, visibility 0.3s, transform 0.3s;
            z-index: 1000;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        `;

        btn.addEventListener('click', scrollToTop);
        document.body.appendChild(btn);

        // Show/hide based on scroll position
        window.addEventListener('scroll', Mauser.utils.throttle(() => {
            if (window.pageYOffset > threshold) {
                btn.style.opacity = '1';
                btn.style.visibility = 'visible';
            } else {
                btn.style.opacity = '0';
                btn.style.visibility = 'hidden';
            }
        }, 100));

        return btn;
    }

    // Initialize on DOM ready
    Mauser.ready(() => {
        init();
        createBackToTop();
    });

    // Public API
    return {
        init,
        scrollTo,
        scrollToTop,
        createBackToTop
    };

})();

// Make globally available
window.MauserLazy = MauserLazy;
window.MauserAnimate = MauserAnimate;
window.MauserScroll = MauserScroll;
