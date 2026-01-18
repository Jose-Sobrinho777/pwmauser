/**
 * Countdown Timer - Mauser Website
 * Handles countdown functionality for deals
 * Compatible with Mustache templating
 */

const MauserCountdown = (function() {
    'use strict';

    const countdowns = [];

    /**
     * Create a countdown timer
     * @param {Object} options - Configuration options
     * @param {HTMLElement|string} options.container - Container element or selector
     * @param {Date|string} options.endDate - End date for countdown
     * @param {Function} options.onComplete - Callback when countdown ends
     * @param {boolean} options.showDays - Show days (default: true)
     * @param {Object} options.labels - Custom labels
     */
    function create(options) {
        const {
            container,
            endDate,
            onComplete = null,
            showDays = true,
            labels = { days: 'Dias', hours: 'Horas', minutes: 'Minutos', seconds: 'Segundos' }
        } = options;

        const containerEl = typeof container === 'string' 
            ? document.querySelector(container) 
            : container;

        if (!containerEl) {
            console.warn('Countdown container not found');
            return null;
        }

        const targetDate = endDate instanceof Date ? endDate : new Date(endDate);
        
        if (isNaN(targetDate.getTime())) {
            console.warn('Invalid countdown date');
            return null;
        }

        const countdown = {
            container: containerEl,
            targetDate,
            onComplete,
            showDays,
            labels,
            interval: null
        };

        // Initial render
        render(countdown);

        // Start interval
        countdown.interval = setInterval(() => {
            const remaining = getTimeRemaining(countdown.targetDate);
            
            if (remaining.total <= 0) {
                clearInterval(countdown.interval);
                renderComplete(countdown);
                if (countdown.onComplete) countdown.onComplete();
                return;
            }

            render(countdown);
        }, 1000);

        countdowns.push(countdown);
        return countdown;
    }

    // Calculate time remaining
    function getTimeRemaining(endDate) {
        const total = endDate.getTime() - Date.now();
        
        if (total <= 0) {
            return { total: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
        }

        return {
            total,
            days: Math.floor(total / (1000 * 60 * 60 * 24)),
            hours: Math.floor((total / (1000 * 60 * 60)) % 24),
            minutes: Math.floor((total / (1000 * 60)) % 60),
            seconds: Math.floor((total / 1000) % 60)
        };
    }

    // Render countdown
    function render(countdown) {
        const remaining = getTimeRemaining(countdown.targetDate);
        const { showDays, labels } = countdown;

        const parts = [];
        
        if (showDays) {
            parts.push({ value: remaining.days, label: labels.days });
        }
        parts.push({ value: remaining.hours, label: labels.hours });
        parts.push({ value: remaining.minutes, label: labels.minutes });
        parts.push({ value: remaining.seconds, label: labels.seconds });

        countdown.container.innerHTML = parts.map(part => `
            <div class="countdown-item">
                <span class="countdown-value">${String(part.value).padStart(2, '0')}</span>
                <span class="countdown-label">${part.label}</span>
            </div>
        `).join('<span class="countdown-separator">:</span>');
    }

    // Render completed state
    function renderComplete(countdown) {
        countdown.container.innerHTML = `
            <div class="countdown-complete" style="text-align: center; padding: 10px;">
                <span style="font-size: 18px; font-weight: 600; color: #F1352B;">Promoção Terminada!</span>
            </div>
        `;
    }

    // Stop a specific countdown
    function stop(countdown) {
        if (countdown && countdown.interval) {
            clearInterval(countdown.interval);
        }
    }

    // Stop all countdowns
    function stopAll() {
        countdowns.forEach(countdown => {
            if (countdown.interval) {
                clearInterval(countdown.interval);
            }
        });
    }

    // Initialize countdowns from DOM
    function initFromDOM() {
        document.querySelectorAll('[data-countdown]').forEach(el => {
            const endDate = el.dataset.countdown;
            const showDays = el.dataset.countdownDays !== 'false';
            
            create({
                container: el,
                endDate,
                showDays
            });
        });
    }

    // Initialize on DOM ready
    Mauser.ready(initFromDOM);

    // Public API
    return {
        create,
        stop,
        stopAll,
        getTimeRemaining
    };

})();

// Make globally available
window.MauserCountdown = MauserCountdown;
