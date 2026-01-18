/**
 * Mobile Menu - Mauser Website
 * Handles mobile navigation menu toggle
 */

const MauserMobileMenu = (function() {
    'use strict';

    let menuToggle = null;
    let mobileNav = null;
    let navOverlay = null;
    let navClose = null;
    let isOpen = false;

    /**
     * Initialize mobile menu
     */
    function init() {
        menuToggle = document.getElementById('mobileMenuToggle');
        mobileNav = document.getElementById('mobileNav');
        navOverlay = document.getElementById('mobileNavOverlay');
        navClose = document.getElementById('mobileNavClose');

        if (!menuToggle || !mobileNav) {
            return;
        }

        bindEvents();
    }

    /**
     * Bind event listeners
     */
    function bindEvents() {
        // Toggle button click
        menuToggle.addEventListener('click', function(e) {
            e.preventDefault();
            toggle();
        });

        // Close button click
        if (navClose) {
            navClose.addEventListener('click', function(e) {
                e.preventDefault();
                close();
            });
        }

        // Overlay click
        if (navOverlay) {
            navOverlay.addEventListener('click', function(e) {
                e.preventDefault();
                close();
            });
        }

        // Close on escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && isOpen) {
                close();
            }
        });

        // Close menu when clicking on a link
        const navLinks = mobileNav.querySelectorAll('.mobile-nav-link');
        navLinks.forEach(function(link) {
            link.addEventListener('click', function() {
                close();
            });
        });

        // Handle window resize
        window.addEventListener('resize', function() {
            if (window.innerWidth >= 768 && isOpen) {
                close();
            }
        });
    }

    /**
     * Toggle menu
     */
    function toggle() {
        if (isOpen) {
            close();
        } else {
            open();
        }
    }

    /**
     * Open menu
     */
    function open() {
        isOpen = true;
        mobileNav.classList.add('active');
        menuToggle.classList.add('active');
        menuToggle.setAttribute('aria-expanded', 'true');
        mobileNav.setAttribute('aria-hidden', 'false');
        document.body.classList.add('mobile-menu-open');
        
        // Focus first menu item for accessibility
        const firstLink = mobileNav.querySelector('.mobile-nav-link');
        if (firstLink) {
            setTimeout(function() {
                firstLink.focus();
            }, 300);
        }
    }

    /**
     * Close menu
     */
    function close() {
        isOpen = false;
        mobileNav.classList.remove('active');
        menuToggle.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileNav.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('mobile-menu-open');
        
        // Return focus to toggle button
        menuToggle.focus();
    }

    /**
     * Check if menu is open
     */
    function getIsOpen() {
        return isOpen;
    }

    // Auto-initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Public API
    return {
        init: init,
        open: open,
        close: close,
        toggle: toggle,
        isOpen: getIsOpen
    };

})();

// Make globally available
window.MauserMobileMenu = MauserMobileMenu;
