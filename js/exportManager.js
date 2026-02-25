/**
 * Export Manager Module
 * Handles exporting data to various formats
 */

class ExportManager {
    /**
     * Export metrics to CSV
     * @param {Array<Object>} metrics - Metrics to export
     * @param {string} filename - Output filename
     */
    exportToCSV(metrics, filename = 'nsight-metrics.csv') {
        if (!metrics || metrics.length === 0) {
            this.showToast('No data to export', 'warning');
            return;
        }

        try {
            // Use original CSV structure
            const headers = ['Sets', 'Section', 'name', 'Description', 'Priority', 'Graphable', 'Line chart', 'Bar Chart'];
            const rows = metrics.map(m => m._original || {
                Sets: m.sets.length > 0 ? `['${m.sets.join("', '")}']` : 'N/A',
                Section: m.section,
                name: m.name,
                Description: m.description,
                Priority: m.priority,
                Graphable: m.graphable,
                'Line chart': m.lineChart,
                'Bar Chart': m.barChart
            });

            const csv = CSVParser.toCSV(rows, headers);
            this.downloadFile(csv, filename, 'text/csv');
            this.showToast(`Exported ${metrics.length} metrics to CSV`, 'success');
        } catch (error) {
            console.error('Export to CSV failed:', error);
            this.showToast('Export failed', 'error');
        }
    }

    /**
     * Export metrics to JSON
     * @param {Array<Object>} metrics - Metrics to export
     * @param {string} filename - Output filename
     */
    exportToJSON(metrics, filename = 'nsight-metrics.json') {
        if (!metrics || metrics.length === 0) {
            this.showToast('No data to export', 'warning');
            return;
        }

        try {
            // Clean up metrics for export (remove internal fields)
            const cleanMetrics = metrics.map(m => ({
                sets: m.sets,
                section: m.section,
                name: m.name,
                description: m.description,
                priority: m.priority,
                graphable: m.graphable,
                lineChart: m.lineChart,
                barChart: m.barChart,
                architecture: m.architecture
            }));

            const json = JSON.stringify({
                exportDate: new Date().toISOString(),
                totalMetrics: cleanMetrics.length,
                metrics: cleanMetrics
            }, null, 2);

            this.downloadFile(json, filename, 'application/json');
            this.showToast(`Exported ${metrics.length} metrics to JSON`, 'success');
        } catch (error) {
            console.error('Export to JSON failed:', error);
            this.showToast('Export failed', 'error');
        }
    }

    /**
     * Copy metric names to clipboard
     * @param {Array<Object>} metrics - Metrics to copy
     */
    async copyToClipboard(metrics) {
        if (!metrics || metrics.length === 0) {
            this.showToast('No metrics to copy', 'warning');
            return;
        }

        try {
            const names = metrics.map(m => m.name).join('\n');
            await navigator.clipboard.writeText(names);
            this.showToast(`Copied ${metrics.length} metric names to clipboard`, 'success');
        } catch (error) {
            console.error('Copy to clipboard failed:', error);
            this.showToast('Copy failed', 'error');
        }
    }

    /**
     * Copy single metric name to clipboard
     * @param {string} metricName - Metric name to copy
     */
    async copySingleMetric(metricName) {
        try {
            await navigator.clipboard.writeText(metricName);
            this.showToast('Metric name copied', 'success');
        } catch (error) {
            console.error('Copy failed:', error);
            this.showToast('Copy failed', 'error');
        }
    }

    /**
     * Download file
     * @param {string} content - File content
     * @param {string} filename - Filename
     * @param {string} mimeType - MIME type
     */
    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    /**
     * Show toast notification
     * @param {string} message - Message to show
     * @param {string} type - Toast type (success, error, warning, info)
     */
    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        const icons = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };

        toast.innerHTML = `
            <div class="toast-icon">${icons[type] || icons.info}</div>
            <div class="toast-content">
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                    <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
            </button>
        `;

        // Add close handler
        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => {
            toast.remove();
        });

        container.appendChild(toast);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (toast.parentElement) {
                toast.style.opacity = '0';
                toast.style.transform = 'translateX(100%)';
                setTimeout(() => toast.remove(), 300);
            }
        }, 5000);
    }

    /**
     * Export current view state (search + filters)
     * @param {Object} state - Current state
     */
    exportState(state) {
        try {
            const stateJSON = JSON.stringify(state, null, 2);
            this.downloadFile(stateJSON, 'nsight-metrics-state.json', 'application/json');
            this.showToast('View state exported', 'success');
        } catch (error) {
            console.error('Export state failed:', error);
            this.showToast('Export failed', 'error');
        }
    }

    /**
     * Generate shareable URL with current state
     * @param {Object} state - Current state
     * @returns {string} Shareable URL
     */
    generateShareableURL(state) {
        const url = new URL(window.location.href);
        url.search = ''; // Clear existing params

        if (state.search) {
            url.searchParams.set('q', state.search);
        }

        if (state.searchMode && state.searchMode !== 'all') {
            url.searchParams.set('mode', state.searchMode);
        }

        if (state.filters) {
            const filterParams = filterManager.toURLParams();
            filterParams.forEach((value, key) => {
                url.searchParams.set(key, value);
            });
        }

        if (state.theme) {
            url.searchParams.set('theme', state.theme);
        }

        return url.toString();
    }

    /**
     * Copy shareable URL to clipboard
     * @param {Object} state - Current state
     */
    async shareURL(state) {
        try {
            const url = this.generateShareableURL(state);
            await navigator.clipboard.writeText(url);
            this.showToast('Shareable link copied to clipboard', 'success');
        } catch (error) {
            console.error('Share URL failed:', error);
            this.showToast('Failed to copy link', 'error');
        }
    }
}

// Create singleton instance
const exportManager = new ExportManager();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ExportManager;
}

// Made with Bob
