/**
 * Main Application Entry Point
 * Initializes the Nsight Compute Metrics Explorer
 */

(function() {
    'use strict';

    /**
     * Initialize application when DOM is ready
     */
    function initializeApp() {
        console.log('Initializing Nsight Compute Metrics Explorer...');
        
        // Remove no-transition class after initial load
        setTimeout(() => {
            document.body.classList.remove('no-transition');
        }, 100);

        // Initialize UI controller
        uiController.initialize()
            .then(() => {
                console.log('Application initialized successfully');
                
                // Log statistics
                const stats = dataStore.getStatistics();
                console.log('Loaded metrics:', stats);
            })
            .catch(error => {
                console.error('Failed to initialize application:', error);
                showErrorMessage('Failed to load application. Please refresh the page.');
            });
    }

    /**
     * Show error message to user
     * @param {string} message - Error message
     */
    function showErrorMessage(message) {
        const container = document.querySelector('.app-main');
        if (!container) return;

        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.cssText = `
            padding: 2rem;
            margin: 2rem;
            background: var(--error-color);
            color: white;
            border-radius: var(--radius-lg);
            text-align: center;
        `;
        errorDiv.innerHTML = `
            <h2>⚠️ Error</h2>
            <p>${message}</p>
        `;
        
        container.innerHTML = '';
        container.appendChild(errorDiv);
    }

    /**
     * Check browser compatibility
     * @returns {boolean}
     */
    function checkBrowserCompatibility() {
        const required = {
            fetch: typeof fetch !== 'undefined',
            promise: typeof Promise !== 'undefined',
            urlSearchParams: typeof URLSearchParams !== 'undefined',
            localStorage: typeof localStorage !== 'undefined',
            resizeObserver: typeof ResizeObserver !== 'undefined'
        };

        const missing = Object.keys(required).filter(key => !required[key]);
        
        if (missing.length > 0) {
            console.error('Missing browser features:', missing);
            showErrorMessage(
                'Your browser does not support all required features. ' +
                'Please use a modern browser like Chrome, Firefox, or Edge.'
            );
            return false;
        }

        return true;
    }

    /**
     * Setup service worker for offline support (optional)
     */
    function setupServiceWorker() {
        if ('serviceWorker' in navigator) {
            // Service worker can be added later for offline support
            console.log('Service Worker support detected');
        }
    }

    /**
     * Handle page visibility changes
     */
    function setupVisibilityHandler() {
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                console.log('Page hidden');
            } else {
                console.log('Page visible');
                // Could refresh data here if needed
            }
        });
    }

    /**
     * Setup error handlers
     */
    function setupErrorHandlers() {
        window.addEventListener('error', (event) => {
            console.error('Global error:', event.error);
        });

        window.addEventListener('unhandledrejection', (event) => {
            console.error('Unhandled promise rejection:', event.reason);
        });
    }

    /**
     * Main entry point
     */
    function main() {
        // Check browser compatibility
        if (!checkBrowserCompatibility()) {
            return;
        }

        // Setup error handlers
        setupErrorHandlers();

        // Setup visibility handler
        setupVisibilityHandler();

        // Setup service worker
        setupServiceWorker();

        // Initialize app when DOM is ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initializeApp);
        } else {
            initializeApp();
        }
    }

    // Start the application
    main();

    // Expose API for debugging (only in development)
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        window.nsightDebug = {
            dataStore,
            searchEngine,
            filterManager,
            exportManager,
            uiController,
            getStats: () => dataStore.getStatistics(),
            getFiltered: () => dataStore.getFilteredMetrics(),
            getAll: () => dataStore.getAllMetrics()
        };
        console.log('Debug API available at window.nsightDebug');
    }

})();

// Made with Bob
