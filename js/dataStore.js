/**
 * Data Store Module
 * Manages metrics data and provides access methods
 */

class MetricsDataStore {
    constructor() {
        this.allMetrics = [];
        this.filteredMetrics = [];
        this.uniqueSections = new Set();
        this.uniqueSets = new Set();
        this.uniqueArchitectures = new Set();
        this.uniquePriorities = new Set();
        this.isLoaded = false;
    }

    /**
     * Load metrics from CSV file
     * @param {string} csvPath - Path to CSV file
     * @param {Function} progressCallback - Progress callback
     * @returns {Promise<void>}
     */
    async loadData(csvPath, progressCallback = null) {
        try {
            const data = await CSVParser.loadFromURL(csvPath, progressCallback);
            this.processData(data);
            this.isLoaded = true;
            return this.allMetrics;
        } catch (error) {
            console.error('Error loading data:', error);
            throw error;
        }
    }

    /**
     * Load metrics from File object
     * @param {File} file - File object from input
     * @returns {Promise<void>}
     */
    async loadFromFile(file) {
        try {
            const data = await CSVParser.loadFromFile(file);
            this.processData(data);
            this.isLoaded = true;
            return this.allMetrics;
        } catch (error) {
            console.error('Error loading data from file:', error);
            throw error;
        }
    }

    /**
     * Process raw CSV data
     * @param {Array<Object>} data - Raw CSV data
     */
    processData(data) {
        this.allMetrics = data.map((row, index) => {
            // Extract architecture from metric name
            const archMatch = row.name?.match(/-arch:(\d+):(\d+):/);
            const architecture = archMatch ? `arch:${archMatch[1]}:${archMatch[2]}` : null;

            // Parse sets field (it's a string representation of an array)
            let sets = [];
            if (row.Sets && row.Sets !== 'N/A') {
                try {
                    // Remove quotes and brackets, split by comma
                    const setsStr = row.Sets.replace(/[\[\]'"]/g, '');
                    sets = setsStr.split(',').map(s => s.trim()).filter(s => s);
                } catch (e) {
                    sets = [];
                }
            }

            // Add to unique collections
            if (row.Section) this.uniqueSections.add(row.Section);
            sets.forEach(set => this.uniqueSets.add(set));
            if (architecture) this.uniqueArchitectures.add(architecture);
            if (row.Priority) this.uniquePriorities.add(row.Priority);

            // Create metric object with core properties
            const metric = {
                id: index,
                sets: sets, // Always an array
                architecture: architecture,
                section: row.Section || '',
                name: row.name || '',
                description: row.Description || '',
                priority: row.Priority || '',
                graphable: row.Graphable || '',
                lineChart: row['Line chart'] || '',
                barChart: row['Bar Chart'] || '',
                // Store original row for export
                _original: row
            };

            // Add all other CSV columns dynamically
            for (const [key, value] of Object.entries(row)) {
                // Skip already processed columns
                if (['Sets', 'Section', 'name', 'Description', 'Priority', 'Graphable', 'Line chart', 'Bar Chart'].includes(key)) {
                    continue;
                }
                
                // Use lowercase property names for additional columns
                const propName = key.toLowerCase().replace(/\s+/g, '');
                metric[propName] = value || '';
            }

            return metric;
        });

        this.filteredMetrics = [...this.allMetrics];
    }

    /**
     * Get all metrics
     * @returns {Array<Object>}
     */
    getAllMetrics() {
        return this.allMetrics;
    }

    /**
     * Get filtered metrics
     * @returns {Array<Object>}
     */
    getFilteredMetrics() {
        return this.filteredMetrics;
    }

    /**
     * Set filtered metrics
     * @param {Array<Object>} metrics
     */
    setFilteredMetrics(metrics) {
        this.filteredMetrics = metrics;
    }

    /**
     * Get unique sections
     * @returns {Array<string>}
     */
    getUniqueSections() {
        return Array.from(this.uniqueSections).sort();
    }

    /**
     * Get unique sets
     * @returns {Array<string>}
     */
    getUniqueSets() {
        return Array.from(this.uniqueSets).sort();
    }

    /**
     * Get unique architectures
     * @returns {Array<string>}
     */
    getUniqueArchitectures() {
        return Array.from(this.uniqueArchitectures).sort();
    }

    /**
     * Get unique priorities
     * @returns {Array<string>}
     */
    getUniquePriorities() {
        return Array.from(this.uniquePriorities).sort((a, b) => {
            // Sort numerically if both are numbers
            const numA = parseInt(a);
            const numB = parseInt(b);
            if (!isNaN(numA) && !isNaN(numB)) {
                return numA - numB;
            }
            return String(a).localeCompare(String(b));
        });
    }

    /**
     * Get statistics
     * @returns {Object}
     */
    getStatistics() {
        return {
            total: this.allMetrics.length,
            filtered: this.filteredMetrics.length,
            sections: this.uniqueSections.size,
            sets: this.uniqueSets.size,
            architectures: this.uniqueArchitectures.size,
            priorities: this.uniquePriorities.size,
            withLineChart: this.allMetrics.filter(m => m.lineChart).length,
            withBarChart: this.allMetrics.filter(m => m.barChart).length,
            withDescription: this.allMetrics.filter(m => m.description).length
        };
    }

    /**
     * Search metrics
     * @param {string} query - Search query
     * @param {string} mode - Search mode (all, name, section, description)
     * @returns {Array<Object>}
     */
    search(query, mode = 'all') {
        if (!query) return this.allMetrics;

        const lowerQuery = query.toLowerCase();
        
        return this.allMetrics.filter(metric => {
            switch (mode) {
                case 'name':
                    return metric.name.toLowerCase().includes(lowerQuery);
                case 'section':
                    return metric.section.toLowerCase().includes(lowerQuery);
                case 'description':
                    return metric.description.toLowerCase().includes(lowerQuery);
                case 'priority':
                    return metric.priority.toLowerCase().includes(lowerQuery);
                case 'all':
                default:
                    return (
                        metric.name.toLowerCase().includes(lowerQuery) ||
                        metric.section.toLowerCase().includes(lowerQuery) ||
                        metric.description.toLowerCase().includes(lowerQuery) ||
                        metric.priority.toLowerCase().includes(lowerQuery) ||
                        metric.sets.some(set => set.toLowerCase().includes(lowerQuery))
                    );
            }
        });
    }

    /**
     * Get metric by ID
     * @param {number} id - Metric ID
     * @returns {Object|null}
     */
    getMetricById(id) {
        return this.allMetrics.find(m => m.id === id) || null;
    }

    /**
     * Clear all data
     */
    clear() {
        this.allMetrics = [];
        this.filteredMetrics = [];
        this.uniqueSections.clear();
        this.uniqueSets.clear();
        this.uniqueArchitectures.clear();
        this.uniquePriorities.clear();
        this.isLoaded = false;
    }
}

// Create singleton instance
const dataStore = new MetricsDataStore();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MetricsDataStore;
}

// Made with Bob
