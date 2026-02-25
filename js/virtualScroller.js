/**
 * Virtual Scroller Module
 * Implements virtual scrolling for efficient rendering of large lists
 */

class VirtualScroller {
    constructor(container, options = {}) {
        this.container = container;
        this.scrollContent = container.querySelector('.scroll-content');
        
        // Configuration
        this.itemHeight = options.itemHeight || 140; // Estimated height per item
        this.bufferSize = options.bufferSize || 5; // Extra items to render above/below
        this.renderCallback = options.renderCallback || null;
        
        // State
        this.items = [];
        this.visibleItems = [];
        this.startIndex = 0;
        this.endIndex = 0;
        this.scrollTop = 0;
        
        // Throttle scroll handler
        this.scrollHandler = this.throttle(this.handleScroll.bind(this), 16); // ~60fps
        
        // Bind events
        this.container.addEventListener('scroll', this.scrollHandler);
        
        // Observe container resize
        this.resizeObserver = new ResizeObserver(() => {
            this.updateVisibleRange();
        });
        this.resizeObserver.observe(this.container);
    }

    /**
     * Set items to display
     * @param {Array} items - Items to display
     */
    setItems(items) {
        this.items = items;
        this.updateTotalHeight();
        this.updateVisibleRange();
    }

    /**
     * Update total height of scroll content
     */
    updateTotalHeight() {
        const totalHeight = this.items.length * this.itemHeight;
        this.scrollContent.style.height = `${totalHeight}px`;
    }

    /**
     * Handle scroll event
     */
    handleScroll() {
        this.scrollTop = this.container.scrollTop;
        this.updateVisibleRange();
    }

    /**
     * Update visible range and render items
     */
    updateVisibleRange() {
        if (this.items.length === 0) {
            this.render([]);
            return;
        }

        const containerHeight = this.container.clientHeight;
        const scrollTop = this.container.scrollTop;

        // Calculate visible range
        const startIndex = Math.max(0, Math.floor(scrollTop / this.itemHeight) - this.bufferSize);
        const visibleCount = Math.ceil(containerHeight / this.itemHeight) + (this.bufferSize * 2);
        const endIndex = Math.min(this.items.length, startIndex + visibleCount);

        // Only update if range changed
        if (startIndex !== this.startIndex || endIndex !== this.endIndex) {
            this.startIndex = startIndex;
            this.endIndex = endIndex;
            
            // Get visible items
            this.visibleItems = this.items.slice(startIndex, endIndex);
            
            // Render
            this.render(this.visibleItems, startIndex);
        }
    }

    /**
     * Render visible items
     * @param {Array} items - Items to render
     * @param {number} startIndex - Start index in full list
     */
    render(items, startIndex = 0) {
        if (!this.renderCallback) {
            console.warn('No render callback provided');
            return;
        }

        // Clear existing content
        this.scrollContent.innerHTML = '';

        if (items.length === 0) {
            return;
        }

        // Create container for visible items
        const itemsContainer = document.createElement('div');
        itemsContainer.style.position = 'absolute';
        itemsContainer.style.top = `${startIndex * this.itemHeight}px`;
        itemsContainer.style.left = '0';
        itemsContainer.style.right = '0';

        // Render each item
        items.forEach((item, index) => {
            const itemElement = this.renderCallback(item, startIndex + index);
            if (itemElement) {
                itemsContainer.appendChild(itemElement);
            }
        });

        this.scrollContent.appendChild(itemsContainer);
    }

    /**
     * Scroll to specific index
     * @param {number} index - Index to scroll to
     * @param {string} behavior - Scroll behavior ('auto' or 'smooth')
     */
    scrollToIndex(index, behavior = 'smooth') {
        const targetScroll = index * this.itemHeight;
        this.container.scrollTo({
            top: targetScroll,
            behavior: behavior
        });
    }

    /**
     * Scroll to top
     * @param {string} behavior - Scroll behavior
     */
    scrollToTop(behavior = 'smooth') {
        this.scrollToIndex(0, behavior);
    }

    /**
     * Get current scroll position info
     * @returns {Object}
     */
    getScrollInfo() {
        return {
            scrollTop: this.scrollTop,
            startIndex: this.startIndex,
            endIndex: this.endIndex,
            visibleCount: this.endIndex - this.startIndex,
            totalItems: this.items.length
        };
    }

    /**
     * Refresh/re-render current view
     */
    refresh() {
        this.updateTotalHeight();
        this.updateVisibleRange();
    }

    /**
     * Update item height and refresh
     * @param {number} height - New item height
     */
    setItemHeight(height) {
        this.itemHeight = height;
        this.refresh();
    }

    /**
     * Throttle function execution
     * @param {Function} func - Function to throttle
     * @param {number} wait - Wait time in ms
     * @returns {Function}
     */
    throttle(func, wait) {
        let timeout = null;
        let previous = 0;

        return function(...args) {
            const now = Date.now();
            const remaining = wait - (now - previous);

            if (remaining <= 0 || remaining > wait) {
                if (timeout) {
                    clearTimeout(timeout);
                    timeout = null;
                }
                previous = now;
                func.apply(this, args);
            } else if (!timeout) {
                timeout = setTimeout(() => {
                    previous = Date.now();
                    timeout = null;
                    func.apply(this, args);
                }, remaining);
            }
        };
    }

    /**
     * Destroy scroller and clean up
     */
    destroy() {
        this.container.removeEventListener('scroll', this.scrollHandler);
        this.resizeObserver.disconnect();
        this.scrollContent.innerHTML = '';
        this.items = [];
        this.visibleItems = [];
    }

    /**
     * Get visible items
     * @returns {Array}
     */
    getVisibleItems() {
        return this.visibleItems;
    }

    /**
     * Get all items
     * @returns {Array}
     */
    getAllItems() {
        return this.items;
    }

    /**
     * Check if item is visible
     * @param {number} index - Item index
     * @returns {boolean}
     */
    isItemVisible(index) {
        return index >= this.startIndex && index < this.endIndex;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VirtualScroller;
}

// Made with Bob
