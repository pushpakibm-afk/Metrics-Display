/**
 * Filter Manager Module
 * Handles filtering of metrics based on various criteria
 */

class FilterManager {
    constructor() {
        this.activeFilters = {
            section: '',
            sets: [],
            architecture: '',
            lineChart: false,
            barChart: false,
            priority: '' // Add priority filter
        };
    }

    /**
     * Set section filter
     * @param {string} section - Section name
     */
    setSection(section) {
        this.activeFilters.section = section;
    }

    /**
     * Set sets filter
     * @param {Array<string>} sets - Array of set names
     */
    setSets(sets) {
        this.activeFilters.sets = sets;
    }

    /**
     * Set architecture filter
     * @param {string} architecture - Architecture string
     */
    setArchitecture(architecture) {
        this.activeFilters.architecture = architecture;
    }

    /**
     * Set priority filter
     * @param {string} priority - Priority value
     */
    setPriority(priority) {
        this.activeFilters.priority = priority;
    }

    /**
     * Set chart type filters
     * @param {boolean} lineChart - Filter for line chart support
     * @param {boolean} barChart - Filter for bar chart support
     */
    setChartTypes(lineChart, barChart) {
        this.activeFilters.lineChart = lineChart;
        this.activeFilters.barChart = barChart;
    }

    /**
     * Apply all active filters to metrics
     * @param {Array<Object>} metrics - Metrics to filter
     * @returns {Array<Object>} Filtered metrics
     */
    applyFilters(metrics) {
        let filtered = [...metrics];

        // Apply section filter
        if (this.activeFilters.section) {
            filtered = this.filterBySection(filtered, this.activeFilters.section);
        }

        // Apply sets filter
        if (this.activeFilters.sets.length > 0) {
            filtered = this.filterBySets(filtered, this.activeFilters.sets);
        }

        // Apply architecture filter
        if (this.activeFilters.architecture) {
            filtered = this.filterByArchitecture(filtered, this.activeFilters.architecture);
        }

        // Apply priority filter
        if (this.activeFilters.priority) {
            filtered = this.filterByPriority(filtered, this.activeFilters.priority);
        }

        // Apply chart type filters
        if (this.activeFilters.lineChart) {
            filtered = filtered.filter(m => {
                // Check for truthy values, 'Yes', 'TRUE', '1', etc.
                const value = String(m.lineChart || '').toLowerCase();
                return value === 'yes' || value === 'true' || value === '1' || value === 'x';
            });
        }

        if (this.activeFilters.barChart) {
            filtered = filtered.filter(m => {
                // Check for truthy values, 'Yes', 'TRUE', '1', etc.
                const value = String(m.barChart || '').toLowerCase();
                return value === 'yes' || value === 'true' || value === '1' || value === 'x';
            });
        }

        return filtered;
    }

    /**
     * Filter by section
     * @param {Array<Object>} metrics - Metrics to filter
     * @param {string} section - Section name
     * @returns {Array<Object>}
     */
    filterBySection(metrics, section) {
        return metrics.filter(m => m.section === section);
    }

    /**
     * Filter by sets (OR logic - metric must have at least one of the selected sets)
     * @param {Array<Object>} metrics - Metrics to filter
     * @param {Array<string>} sets - Set names
     * @returns {Array<Object>}
     */
    filterBySets(metrics, sets) {
        if (sets.length === 0) return metrics;
        
        return metrics.filter(metric => {
            return sets.some(set => metric.sets.includes(set));
        });
    }

    /**
     * Filter by architecture
     * @param {Array<Object>} metrics - Metrics to filter
     * @param {string} architecture - Architecture string
     * @returns {Array<Object>}
     */
    filterByArchitecture(metrics, architecture) {
        return metrics.filter(m => m.architecture === architecture);
    }

    /**
     * Filter by priority
     * @param {Array<Object>} metrics - Metrics to filter
     * @param {string} priority - Priority value
     * @returns {Array<Object>}
     */
    filterByPriority(metrics, priority) {
        return metrics.filter(m => {
            const metricPriority = String(m.priority || '').trim();
            return metricPriority === priority;
        });
    }

    /**
     * Check if any filters are active
     * @returns {boolean}
     */
    hasActiveFilters() {
        return (
            this.activeFilters.section !== '' ||
            this.activeFilters.sets.length > 0 ||
            this.activeFilters.architecture !== '' ||
            this.activeFilters.priority !== '' ||
            this.activeFilters.lineChart ||
            this.activeFilters.barChart
        );
    }

    /**
     * Get active filters summary
     * @returns {Object}
     */
    getActiveFiltersSummary() {
        const summary = {};
        
        if (this.activeFilters.section) {
            summary.section = this.activeFilters.section;
        }
        
        if (this.activeFilters.sets.length > 0) {
            summary.sets = this.activeFilters.sets;
        }
        
        if (this.activeFilters.architecture) {
            summary.architecture = this.activeFilters.architecture;
        }
        
        if (this.activeFilters.priority) {
            summary.priority = this.activeFilters.priority;
        }
        
        if (this.activeFilters.lineChart) {
            summary.lineChart = true;
        }
        
        if (this.activeFilters.barChart) {
            summary.barChart = true;
        }
        
        return summary;
    }

    /**
     * Reset all filters
     */
    reset() {
        this.activeFilters = {
            section: '',
            sets: [],
            architecture: '',
            priority: '',
            lineChart: false,
            barChart: false
        };
    }

    /**
     * Load filters from object
     * @param {Object} filters - Filters object
     */
    loadFilters(filters) {
        if (filters.section) this.activeFilters.section = filters.section;
        if (filters.sets) this.activeFilters.sets = filters.sets;
        if (filters.architecture) this.activeFilters.architecture = filters.architecture;
        if (filters.priority) this.activeFilters.priority = filters.priority;
        if (filters.lineChart) this.activeFilters.lineChart = filters.lineChart;
        if (filters.barChart) this.activeFilters.barChart = filters.barChart;
    }

    /**
     * Export filters to URL parameters
     * @returns {URLSearchParams}
     */
    toURLParams() {
        const params = new URLSearchParams();
        
        if (this.activeFilters.section) {
            params.set('section', this.activeFilters.section);
        }
        
        if (this.activeFilters.sets.length > 0) {
            params.set('sets', this.activeFilters.sets.join(','));
        }
        
        if (this.activeFilters.architecture) {
            params.set('arch', this.activeFilters.architecture);
        }
        
        if (this.activeFilters.priority) {
            params.set('priority', this.activeFilters.priority);
        }
        
        if (this.activeFilters.lineChart) {
            params.set('lineChart', '1');
        }
        
        if (this.activeFilters.barChart) {
            params.set('barChart', '1');
        }
        
        return params;
    }

    /**
     * Load filters from URL parameters
     * @param {URLSearchParams} params - URL parameters
     */
    fromURLParams(params) {
        this.reset();
        
        const section = params.get('section');
        if (section) this.activeFilters.section = section;
        
        const sets = params.get('sets');
        if (sets) this.activeFilters.sets = sets.split(',').filter(s => s);
        
        const arch = params.get('arch');
        if (arch) this.activeFilters.architecture = arch;
        
        const priority = params.get('priority');
        if (priority) this.activeFilters.priority = priority;
        
        const lineChart = params.get('lineChart');
        if (lineChart === '1') this.activeFilters.lineChart = true;
        
        const barChart = params.get('barChart');
        if (barChart === '1') this.activeFilters.barChart = true;
    }

    /**
     * Get filter count
     * @returns {number}
     */
    getFilterCount() {
        let count = 0;
        if (this.activeFilters.section) count++;
        if (this.activeFilters.sets.length > 0) count++;
        if (this.activeFilters.architecture) count++;
        if (this.activeFilters.priority) count++;
        if (this.activeFilters.lineChart) count++;
        if (this.activeFilters.barChart) count++;
        return count;
    }
}

// Create singleton instance
const filterManager = new FilterManager();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FilterManager;
}

// Made with Bob
