/**
 * Image Gallery & Lightbox - Mauser Website
 * Product image gallery with zoom and lightbox
 */

const MauserGallery = (function() {
    'use strict';

    let lightbox = null;
    let currentIndex = 0;
    let images = [];

    // ============================================
    // LIGHTBOX
    // ============================================
    function createLightbox() {
        if (lightbox) return;

        lightbox = document.createElement('div');
        lightbox.className = 'mauser-lightbox';
        lightbox.innerHTML = `
            <div class="lightbox-overlay"></div>
            <div class="lightbox-container">
                <button class="lightbox-close" aria-label="Fechar">&times;</button>
                <button class="lightbox-prev" aria-label="Anterior">
                    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/></svg>
                </button>
                <div class="lightbox-content">
                    <img class="lightbox-image" src="" alt="">
                    <div class="lightbox-zoom-hint">Clique para zoom</div>
                </div>
                <button class="lightbox-next" aria-label="Próximo">
                    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/></svg>
                </button>
                <div class="lightbox-thumbnails"></div>
                <div class="lightbox-counter"></div>
            </div>
        `;

        const style = document.createElement('style');
        style.textContent = `
            .mauser-lightbox {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: 10000;
                display: none;
                animation: fadeIn 0.3s ease;
            }
            .mauser-lightbox.active {
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .lightbox-overlay {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.9);
            }
            .lightbox-container {
                position: relative;
                max-width: 90vw;
                max-height: 90vh;
                display: flex;
                flex-direction: column;
                align-items: center;
            }
            .lightbox-content {
                position: relative;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .lightbox-image {
                max-width: 85vw;
                max-height: 70vh;
                object-fit: contain;
                border-radius: 8px;
                cursor: zoom-in;
                transition: transform 0.3s ease;
            }
            .lightbox-image.zoomed {
                cursor: zoom-out;
                transform: scale(2);
            }
            .lightbox-zoom-hint {
                position: absolute;
                bottom: 10px;
                left: 50%;
                transform: translateX(-50%);
                background: rgba(0,0,0,0.7);
                color: white;
                padding: 6px 12px;
                border-radius: 20px;
                font-size: 12px;
                opacity: 0;
                transition: opacity 0.3s;
            }
            .lightbox-content:hover .lightbox-zoom-hint {
                opacity: 1;
            }
            .lightbox-close {
                position: absolute;
                top: -40px;
                right: 0;
                background: transparent;
                border: none;
                color: white;
                font-size: 36px;
                cursor: pointer;
                width: 40px;
                height: 40px;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: transform 0.2s;
            }
            .lightbox-close:hover {
                transform: scale(1.2);
            }
            .lightbox-prev, .lightbox-next {
                position: absolute;
                top: 50%;
                transform: translateY(-50%);
                background: rgba(255,255,255,0.1);
                border: none;
                color: white;
                width: 50px;
                height: 50px;
                border-radius: 50%;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.2s;
            }
            .lightbox-prev { left: -70px; }
            .lightbox-next { right: -70px; }
            .lightbox-prev:hover, .lightbox-next:hover {
                background: rgba(255,255,255,0.2);
                transform: translateY(-50%) scale(1.1);
            }
            .lightbox-prev svg, .lightbox-next svg {
                width: 30px;
                height: 30px;
            }
            .lightbox-thumbnails {
                display: flex;
                gap: 10px;
                margin-top: 20px;
                padding: 10px;
                overflow-x: auto;
                max-width: 80vw;
            }
            .lightbox-thumbnail {
                width: 60px;
                height: 60px;
                border-radius: 6px;
                overflow: hidden;
                cursor: pointer;
                opacity: 0.5;
                transition: all 0.2s;
                flex-shrink: 0;
                border: 2px solid transparent;
            }
            .lightbox-thumbnail:hover {
                opacity: 0.8;
            }
            .lightbox-thumbnail.active {
                opacity: 1;
                border-color: #F1352B;
            }
            .lightbox-thumbnail img {
                width: 100%;
                height: 100%;
                object-fit: cover;
            }
            .lightbox-counter {
                color: rgba(255,255,255,0.7);
                font-size: 14px;
                margin-top: 10px;
            }
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            @media (max-width: 768px) {
                .lightbox-prev { left: 10px; }
                .lightbox-next { right: 10px; }
                .lightbox-prev, .lightbox-next {
                    width: 40px;
                    height: 40px;
                }
            }
        `;
        document.head.appendChild(style);
        document.body.appendChild(lightbox);

        // Event listeners
        lightbox.querySelector('.lightbox-overlay').addEventListener('click', close);
        lightbox.querySelector('.lightbox-close').addEventListener('click', close);
        lightbox.querySelector('.lightbox-prev').addEventListener('click', prev);
        lightbox.querySelector('.lightbox-next').addEventListener('click', next);
        
        const img = lightbox.querySelector('.lightbox-image');
        img.addEventListener('click', () => img.classList.toggle('zoomed'));

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('active')) return;
            if (e.key === 'Escape') close();
            if (e.key === 'ArrowLeft') prev();
            if (e.key === 'ArrowRight') next();
        });
    }

    function open(imageList, startIndex = 0) {
        createLightbox();
        images = imageList;
        currentIndex = startIndex;
        
        updateLightboxContent();
        renderThumbnails();
        
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function close() {
        if (lightbox) {
            lightbox.classList.remove('active');
            document.body.style.overflow = '';
            lightbox.querySelector('.lightbox-image').classList.remove('zoomed');
        }
    }

    function next() {
        currentIndex = (currentIndex + 1) % images.length;
        updateLightboxContent();
    }

    function prev() {
        currentIndex = (currentIndex - 1 + images.length) % images.length;
        updateLightboxContent();
    }

    function updateLightboxContent() {
        const img = lightbox.querySelector('.lightbox-image');
        img.src = images[currentIndex];
        img.classList.remove('zoomed');
        
        lightbox.querySelector('.lightbox-counter').textContent = 
            `${currentIndex + 1} / ${images.length}`;
        
        // Update thumbnails
        lightbox.querySelectorAll('.lightbox-thumbnail').forEach((thumb, i) => {
            thumb.classList.toggle('active', i === currentIndex);
        });
    }

    function renderThumbnails() {
        const container = lightbox.querySelector('.lightbox-thumbnails');
        container.innerHTML = images.map((src, i) => `
            <div class="lightbox-thumbnail ${i === currentIndex ? 'active' : ''}" data-index="${i}">
                <img src="${src}" alt="">
            </div>
        `).join('');

        container.querySelectorAll('.lightbox-thumbnail').forEach(thumb => {
            thumb.addEventListener('click', () => {
                currentIndex = parseInt(thumb.dataset.index);
                updateLightboxContent();
            });
        });
    }

    // ============================================
    // PRODUCT GALLERY
    // ============================================
    function initProductGallery(container) {
        const mainImage = container.querySelector('.main-image, .main-image-container img');
        const thumbnails = container.querySelectorAll('.thumbnail, .thumbnails img');
        
        if (!mainImage || !thumbnails.length) return;

        const allImages = Array.from(thumbnails).map(t => t.src || t.querySelector('img')?.src);

        thumbnails.forEach((thumb, index) => {
            thumb.style.cursor = 'pointer';
            thumb.addEventListener('click', () => {
                const src = thumb.src || thumb.querySelector('img')?.src;
                mainImage.src = src;
                
                thumbnails.forEach(t => t.classList.remove('active'));
                thumb.classList.add('active');
            });
        });

        // Click main image to open lightbox
        mainImage.style.cursor = 'pointer';
        mainImage.addEventListener('click', () => {
            const currentSrc = mainImage.src;
            const startIndex = allImages.indexOf(currentSrc);
            open(allImages, startIndex > -1 ? startIndex : 0);
        });
    }

    // ============================================
    // AUTO-INIT
    // ============================================
    function init() {
        // Auto-init for product galleries
        document.querySelectorAll('.product-gallery, .produto-galeria').forEach(initProductGallery);
        
        // Make any image with data-gallery attribute clickable
        document.querySelectorAll('[data-gallery]').forEach(img => {
            img.style.cursor = 'pointer';
            img.addEventListener('click', () => {
                const gallery = img.dataset.gallery;
                const galleryImages = Array.from(
                    document.querySelectorAll(`[data-gallery="${gallery}"]`)
                ).map(el => el.src);
                
                const startIndex = galleryImages.indexOf(img.src);
                open(galleryImages, startIndex > -1 ? startIndex : 0);
            });
        });

        console.log('📷 Gallery initialized');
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
        close,
        next,
        prev,
        initProductGallery
    };

})();

// Make globally available
window.MauserGallery = MauserGallery;
