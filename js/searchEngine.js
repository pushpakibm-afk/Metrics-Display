/**
 * Search Engine Module
 * Handles searching and highlighting of metrics
 */

class SearchEngine {
    constructor() {
        this.searchMode = 'all';
        this.lastQuery = '';
    }

    /**
     * Set search mode
     * @param {string} mode - Search mode (all, name, section, description)
     */
    setMode(mode) {
        this.searchMode = mode;
    }

    /**
     * Search metrics with current mode
     * @param {string} query - Search query
     * @param {Array<Object>} metrics - Metrics to search
     * @returns {Array<Object>} Filtered metrics
     */
    search(query, metrics) {
        this.lastQuery = query;
        
        if (!query || !query.trim()) {
            return metrics;
        }

        const lowerQuery = query.toLowerCase().trim();
        const queryTerms = lowerQuery.split(/\s+/);

        return metrics.filter(metric => {
            return this.matchesQuery(metric, queryTerms);
        });
    }

    /**
     * Check if metric matches query
     * @param {Object} metric - Metric to check
     * @param {Array<string>} queryTerms - Query terms
     * @returns {boolean}
     */
    matchesQuery(metric, queryTerms) {
        const searchFields = this.getSearchFields(metric);
        
        // All query terms must match at least one field
        return queryTerms.every(term => {
            return searchFields.some(field => 
                field.toLowerCase().includes(term)
            );
        });
    }

    /**
     * Get fields to search based on mode
     * @param {Object} metric - Metric object
     * @returns {Array<string>}
     */
    getSearchFields(metric) {
        switch (this.searchMode) {
            case 'name':
                return [metric.name];
            case 'section':
                return [metric.section];
            case 'description':
                return [metric.description];
            case 'all':
            default:
                return [
                    metric.name,
                    metric.section,
                    metric.description,
                    ...metric.sets,
                    metric.architecture || ''
                ].filter(Boolean);
        }
    }

    /**
     * Highlight matches in text
     * @param {string} text - Text to highlight
     * @param {string} query - Search query
     * @returns {string} HTML with highlighted matches
     */
    highlightMatches(text, query = null) {
        if (!text) return '';
        
        const searchQuery = query || this.lastQuery;
        if (!searchQuery || !searchQuery.trim()) {
            return this.escapeHtml(text);
        }

        const terms = searchQuery.toLowerCase().trim().split(/\s+/);
        let result = this.escapeHtml(text);

        // Sort terms by length (longest first) to avoid partial replacements
        terms.sort((a, b) => b.length - a.length);

        terms.forEach(term => {
            if (term.length < 2) return; // Skip very short terms

            // Create case-insensitive regex
            const regex = new RegExp(`(${this.escapeRegex(term)})`, 'gi');
            result = result.replace(regex, '<mark>$1</mark>');
        });

        return result;
    }

    /**
     * Escape HTML special characters
     * @param {string} text - Text to escape
     * @returns {string}
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Escape regex special characters
     * @param {string} text - Text to escape
     * @returns {string}
     */
    escapeRegex(text) {
        return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    /**
     * Fuzzy match score (Levenshtein distance based)
     * @param {string} text - Text to match
     * @param {string} query - Query string
     * @returns {number} Match score (0-1, higher is better)
     */
    fuzzyMatchScore(text, query) {
        if (!text || !query) return 0;
        
        const lowerText = text.toLowerCase();
        const lowerQuery = query.toLowerCase();

        // Exact match
        if (lowerText === lowerQuery) return 1;

        // Contains match
        if (lowerText.includes(lowerQuery)) {
            return 0.8 + (0.2 * (lowerQuery.length / lowerText.length));
        }

        // Calculate Levenshtein distance
        const distance = this.levenshteinDistance(lowerText, lowerQuery);
        const maxLength = Math.max(lowerText.length, lowerQuery.length);
        
        return Math.max(0, 1 - (distance / maxLength));
    }

    /**
     * Calculate Levenshtein distance between two strings
     * @param {string} str1 - First string
     * @param {string} str2 - Second string
     * @returns {number} Distance
     */
    levenshteinDistance(str1, str2) {
        const matrix = [];

        for (let i = 0; i <= str2.length; i++) {
            matrix[i] = [i];
        }

        for (let j = 0; j <= str1.length; j++) {
            matrix[0][j] = j;
        }

        for (let i = 1; i <= str2.length; i++) {
            for (let j = 1; j <= str1.length; j++) {
                if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1, // substitution
                        matrix[i][j - 1] + 1,     // insertion
                        matrix[i - 1][j] + 1      // deletion
                    );
                }
            }
        }

        return matrix[str2.length][str1.length];
    }

    /**
     * Get search suggestions based on partial query
     * @param {string} query - Partial query
     * @param {Array<Object>} metrics - All metrics
     * @param {number} limit - Max suggestions
     * @returns {Array<string>}
     */
    getSuggestions(query, metrics, limit = 5) {
        if (!query || query.length < 2) return [];

        const lowerQuery = query.toLowerCase();
        const suggestions = new Set();

        metrics.forEach(metric => {
            // Check metric name
            if (metric.name.toLowerCase().includes(lowerQuery)) {
                suggestions.add(metric.name);
            }
            
            // Check section
            if (metric.section.toLowerCase().includes(lowerQuery)) {
                suggestions.add(metric.section);
            }

            // Check sets
            metric.sets.forEach(set => {
                if (set.toLowerCase().includes(lowerQuery)) {
                    suggestions.add(set);
                }
            });
        });

        return Array.from(suggestions).slice(0, limit);
    }

    /**
     * Clear search state
     */
    clear() {
        this.lastQuery = '';
    }
}

// Create singleton instance
const searchEngine = new SearchEngine();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SearchEngine;
}

// Made with Bob
