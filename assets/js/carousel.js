/**
 * Carousel/Slider - Mauser Website
 * Reusable carousel component
 * Compatible with Mustache templating
 */

const MauserCarousel = (function() {
    'use strict';

    const carousels = [];

    /**
     * Create a carousel
     * @param {Object} options - Configuration options
     */
    function create(options) {
        const {
            container,
            itemSelector = '.carousel-item',
            prevBtn = '.carousel-prev',
            nextBtn = '.carousel-next',
            dotsContainer = null,
            autoplay = false,
            autoplayInterval = 5000,
            loop = true,
            slidesToShow = 1,
            slidesToScroll = 1,
            gap = 24,
            responsive = [],
            onChange = null
        } = options;

        const containerEl = typeof container === 'string'
            ? document.querySelector(container)
            : container;

        if (!containerEl) {
            console.warn('Carousel container not found');
            return null;
        }

        const track = containerEl.querySelector('.carousel-track') || containerEl;
        const items = Array.from(track.querySelectorAll(itemSelector));
        
        if (items.length === 0) {
            console.warn('No carousel items found');
            return null;
        }

        const carousel = {
            container: containerEl,
            track,
            items,
            prevBtn: containerEl.querySelector(prevBtn),
            nextBtn: containerEl.querySelector(nextBtn),
            dotsContainer: dotsContainer ? containerEl.querySelector(dotsContainer) : null,
            currentIndex: 0,
            autoplay,
            autoplayInterval,
            autoplayTimer: null,
            loop,
            slidesToShow: getResponsiveValue(slidesToShow, responsive, 'slidesToShow'),
            slidesToScroll: getResponsiveValue(slidesToScroll, responsive, 'slidesToScroll'),
            gap,
            responsive,
            onChange,
            isDragging: false,
            startX: 0,
            scrollLeft: 0
        };

        // Setup styles
        setupStyles(carousel);
        
        // Bind events
        bindEvents(carousel);
        
        // Create dots if container exists
        if (carousel.dotsContainer) {
            createDots(carousel);
        }

        // Start autoplay
        if (carousel.autoplay) {
            startAutoplay(carousel);
        }

        // Initial state
        updateButtons(carousel);
        updateDots(carousel);

        carousels.push(carousel);
        
        console.log('🎠 Carousel initialized with', items.length, 'items');
        
        return carousel;
    }

    // Get responsive value
    function getResponsiveValue(defaultValue, responsive, prop) {
        if (!responsive.length) return defaultValue;

        const width = window.innerWidth;
        let value = defaultValue;

        responsive.forEach(bp => {
            if (width <= bp.breakpoint && bp[prop] !== undefined) {
                value = bp[prop];
            }
        });

        return value;
    }

    // Setup carousel styles
    function setupStyles(carousel) {
        const { track, items, slidesToShow, gap } = carousel;
        
        track.style.cssText = `
            display: flex;
            gap: ${gap}px;
            transition: transform 0.3s ease;
            touch-action: pan-y;
        `;

        const itemWidth = `calc((100% - ${gap * (slidesToShow - 1)}px) / ${slidesToShow})`;
        
        items.forEach(item => {
            item.style.cssText = `
                flex: 0 0 ${itemWidth};
                min-width: ${itemWidth};
            `;
        });

        // Wrapper overflow
        const wrapper = track.parentElement;
        if (wrapper && wrapper !== carousel.container) {
            wrapper.style.overflow = 'hidden';
        }
    }

    // Bind events
    function bindEvents(carousel) {
        // Navigation buttons
        if (carousel.prevBtn) {
            carousel.prevBtn.addEventListener('click', () => prev(carousel));
        }

        if (carousel.nextBtn) {
            carousel.nextBtn.addEventListener('click', () => next(carousel));
        }

        // Touch/Mouse drag
        carousel.track.addEventListener('mousedown', (e) => startDrag(carousel, e));
        carousel.track.addEventListener('mousemove', (e) => drag(carousel, e));
        carousel.track.addEventListener('mouseup', () => endDrag(carousel));
        carousel.track.addEventListener('mouseleave', () => endDrag(carousel));

        carousel.track.addEventListener('touchstart', (e) => startDrag(carousel, e), { passive: true });
        carousel.track.addEventListener('touchmove', (e) => drag(carousel, e), { passive: true });
        carousel.track.addEventListener('touchend', () => endDrag(carousel));

        // Pause autoplay on hover
        if (carousel.autoplay) {
            carousel.container.addEventListener('mouseenter', () => stopAutoplay(carousel));
            carousel.container.addEventListener('mouseleave', () => startAutoplay(carousel));
        }

        // Responsive handling
        if (carousel.responsive.length > 0) {
            window.addEventListener('resize', Mauser.utils.debounce(() => {
                carousel.slidesToShow = getResponsiveValue(
                    carousel.slidesToShow, 
                    carousel.responsive, 
                    'slidesToShow'
                );
                carousel.slidesToScroll = getResponsiveValue(
                    carousel.slidesToScroll, 
                    carousel.responsive, 
                    'slidesToScroll'
                );
                setupStyles(carousel);
                goTo(carousel, carousel.currentIndex);
            }, 200));
        }

        // Keyboard navigation when focused
        carousel.container.setAttribute('tabindex', '0');
        carousel.container.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') prev(carousel);
            if (e.key === 'ArrowRight') next(carousel);
        });
    }

    // Create pagination dots
    function createDots(carousel) {
        const totalDots = Math.ceil((carousel.items.length - carousel.slidesToShow + 1) / carousel.slidesToScroll);
        
        carousel.dotsContainer.innerHTML = '';
        
        for (let i = 0; i < totalDots; i++) {
            const dot = document.createElement('button');
            dot.className = 'carousel-dot';
            dot.setAttribute('aria-label', `Slide ${i + 1}`);
            dot.style.cssText = `
                width: 10px;
                height: 10px;
                border-radius: 50%;
                border: none;
                background: #ddd;
                margin: 0 4px;
                cursor: pointer;
                transition: background 0.2s;
            `;
            
            dot.addEventListener('click', () => {
                goTo(carousel, i * carousel.slidesToScroll);
            });
            
            carousel.dotsContainer.appendChild(dot);
        }
    }

    // Update dots active state
    function updateDots(carousel) {
        if (!carousel.dotsContainer) return;

        const dots = carousel.dotsContainer.querySelectorAll('.carousel-dot');
        const activeIndex = Math.floor(carousel.currentIndex / carousel.slidesToScroll);

        dots.forEach((dot, i) => {
            dot.style.background = i === activeIndex ? '#F1352B' : '#ddd';
        });
    }

    // Update button states
    function updateButtons(carousel) {
        const { prevBtn, nextBtn, currentIndex, items, slidesToShow, loop } = carousel;
        const maxIndex = items.length - slidesToShow;

        if (prevBtn) {
            prevBtn.disabled = !loop && currentIndex <= 0;
            prevBtn.style.opacity = prevBtn.disabled ? '0.5' : '1';
        }

        if (nextBtn) {
            nextBtn.disabled = !loop && currentIndex >= maxIndex;
            nextBtn.style.opacity = nextBtn.disabled ? '0.5' : '1';
        }
    }

    // Go to specific slide
    function goTo(carousel, index) {
        const maxIndex = carousel.items.length - carousel.slidesToShow;
        
        if (carousel.loop) {
            if (index < 0) index = maxIndex;
            if (index > maxIndex) index = 0;
        } else {
            index = Math.max(0, Math.min(index, maxIndex));
        }

        carousel.currentIndex = index;

        const itemWidth = carousel.items[0].offsetWidth + carousel.gap;
        const translateX = -index * itemWidth;

        carousel.track.style.transform = `translateX(${translateX}px)`;

        updateButtons(carousel);
        updateDots(carousel);

        if (carousel.onChange) {
            carousel.onChange(carousel.currentIndex, carousel.items[carousel.currentIndex]);
        }
    }

    // Next slide
    function next(carousel) {
        goTo(carousel, carousel.currentIndex + carousel.slidesToScroll);
    }

    // Previous slide
    function prev(carousel) {
        goTo(carousel, carousel.currentIndex - carousel.slidesToScroll);
    }

    // Drag functionality
    function startDrag(carousel, e) {
        carousel.isDragging = true;
        carousel.startX = e.type.includes('mouse') ? e.pageX : e.touches[0].pageX;
        carousel.track.style.transition = 'none';
        carousel.track.style.cursor = 'grabbing';
    }

    function drag(carousel, e) {
        if (!carousel.isDragging) return;
        
        e.preventDefault();
        const x = e.type.includes('mouse') ? e.pageX : e.touches[0].pageX;
        const walk = x - carousel.startX;

        const itemWidth = carousel.items[0].offsetWidth + carousel.gap;
        const currentTranslate = -carousel.currentIndex * itemWidth + walk;

        carousel.track.style.transform = `translateX(${currentTranslate}px)`;
    }

    function endDrag(carousel) {
        if (!carousel.isDragging) return;
        
        carousel.isDragging = false;
        carousel.track.style.transition = 'transform 0.3s ease';
        carousel.track.style.cursor = '';

        // Snap to nearest slide
        goTo(carousel, carousel.currentIndex);
    }

    // Autoplay controls
    function startAutoplay(carousel) {
        if (carousel.autoplayTimer) return;
        
        carousel.autoplayTimer = setInterval(() => {
            next(carousel);
        }, carousel.autoplayInterval);
    }

    function stopAutoplay(carousel) {
        if (carousel.autoplayTimer) {
            clearInterval(carousel.autoplayTimer);
            carousel.autoplayTimer = null;
        }
    }

    // Destroy carousel
    function destroy(carousel) {
        stopAutoplay(carousel);
        
        // Remove from array
        const index = carousels.indexOf(carousel);
        if (index > -1) {
            carousels.splice(index, 1);
        }
    }

    // Initialize carousels from DOM
    function initFromDOM() {
        document.querySelectorAll('[data-carousel]').forEach(el => {
            const options = {
                container: el,
                slidesToShow: parseInt(el.dataset.carouselShow) || 1,
                slidesToScroll: parseInt(el.dataset.carouselScroll) || 1,
                autoplay: el.dataset.carouselAutoplay === 'true',
                loop: el.dataset.carouselLoop !== 'false'
            };
            
            create(options);
        });
    }

    // Initialize on DOM ready
    Mauser.ready(initFromDOM);

    // Public API
    return {
        create,
        goTo,
        next,
        prev,
        destroy,
        startAutoplay,
        stopAutoplay
    };

})();

// Make globally available
window.MauserCarousel = MauserCarousel;
