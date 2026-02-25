/**
 * UI Controller Module
 * Manages UI interactions and coordinates between modules
 */

class UIController {
    constructor() {
        this.virtualScroller = null;
        this.searchDebounceTimer = null;
        this.currentTheme = 'dark';
    }

    /**
     * Initialize UI controller
     */
    async initialize() {
        // Initialize virtual scroller
        const scrollerContainer = document.getElementById('virtualScroller');
        this.virtualScroller = new VirtualScroller(scrollerContainer, {
            itemHeight: 140,
            bufferSize: 5,
            renderCallback: this.renderMetricCard.bind(this)
        });

        // Setup event listeners
        this.setupEventListeners();

        // Load theme from localStorage
        this.loadTheme();

        // Load data from URL parameters if present
        this.loadFromURL();

        // Show loading indicator
        this.showLoading(true);

        try {
            // Load CSV data
            await dataStore.loadData('metrics_with_sections(final).csv', (progress) => {
                console.log(`Loading: ${progress.toFixed(1)}%`);
            });

            // Initialize filters
            this.initializeFilters();

            // Update display
            this.updateDisplay();

            this.showLoading(false);
        } catch (error) {
            console.error('Failed to load data:', error);
            this.showLoading(false);
            
            // Show file upload section for manual loading
            this.showFileUpload();
        }
    }

    /**
     * Setup all event listeners
     */
    setupEventListeners() {
        // Search input
        const searchInput = document.getElementById('searchInput');
        searchInput.addEventListener('input', (e) => {
            this.handleSearchInput(e.target.value);
        });

        // Search mode
        const searchMode = document.getElementById('searchMode');
        searchMode.addEventListener('change', (e) => {
            searchEngine.setMode(e.target.value);
            this.updateDisplay();
            this.updateURL();
        });

        // Clear search
        const clearSearch = document.getElementById('clearSearch');
        clearSearch.addEventListener('click', () => {
            searchInput.value = '';
            this.handleSearchInput('');
        });

        // Filter toggle
        const toggleFilters = document.getElementById('toggleFilters');
        const filterSection = document.querySelector('.filter-section');
        toggleFilters.addEventListener('click', () => {
            filterSection.classList.toggle('collapsed');
        });

        // Section filter
        const sectionFilter = document.getElementById('sectionFilter');
        sectionFilter.addEventListener('change', (e) => {
            filterManager.setSection(e.target.value);
            this.applyFiltersAndUpdate();
        });

        // Architecture filter
        const archFilter = document.getElementById('archFilter');
        archFilter.addEventListener('change', (e) => {
            filterManager.setArchitecture(e.target.value);
            this.applyFiltersAndUpdate();
        });

        // Priority filter
        const priorityFilter = document.getElementById('priorityFilter');
        priorityFilter.addEventListener('change', (e) => {
            filterManager.setPriority(e.target.value);
            this.applyFiltersAndUpdate();
        });

        // Chart type filters
        const lineChartFilter = document.getElementById('filterLineChart');
        const barChartFilter = document.getElementById('filterBarChart');
        
        lineChartFilter.addEventListener('change', (e) => {
            filterManager.setChartTypes(e.target.checked, barChartFilter.checked);
            this.applyFiltersAndUpdate();
        });

        barChartFilter.addEventListener('change', (e) => {
            filterManager.setChartTypes(lineChartFilter.checked, e.target.checked);
            this.applyFiltersAndUpdate();
        });

        // Reset filters
        const resetFilters = document.getElementById('resetFilters');
        resetFilters.addEventListener('click', () => {
            this.resetFilters();
        });

        // Export buttons
        const exportCSV = document.getElementById('exportCSV');
        exportCSV.addEventListener('click', () => {
            exportManager.exportToCSV(dataStore.getFilteredMetrics());
        });

        const exportJSON = document.getElementById('exportJSON');
        exportJSON.addEventListener('click', () => {
            exportManager.exportToJSON(dataStore.getFilteredMetrics());
        });

        // Theme toggle
        const themeToggle = document.getElementById('themeToggle');
        themeToggle.addEventListener('click', () => {
            this.toggleTheme();
        });

        // Help modal
        const helpBtn = document.getElementById('helpBtn');
        const helpModal = document.getElementById('helpModal');
        const closeHelp = document.getElementById('closeHelp');

        helpBtn.addEventListener('click', () => {
            helpModal.style.display = 'flex';
        });

        closeHelp.addEventListener('click', () => {
            helpModal.style.display = 'none';
        });

        helpModal.addEventListener('click', (e) => {
            if (e.target === helpModal) {
                helpModal.style.display = 'none';
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcut(e);
        });
    }

    /**
     * Handle search input with debouncing
     * @param {string} query - Search query
     */
    handleSearchInput(query) {
        clearTimeout(this.searchDebounceTimer);
        
        this.searchDebounceTimer = setTimeout(() => {
            this.performSearch(query);
        }, 300);
    }

    /**
     * Perform search
     * @param {string} query - Search query
     */
    performSearch(query) {
        const searchMode = document.getElementById('searchMode').value;
        searchEngine.setMode(searchMode);
        
        let results = dataStore.getAllMetrics();
        
        // Apply search
        if (query) {
            results = searchEngine.search(query, results);
        }
        
        // Apply filters
        results = filterManager.applyFilters(results);
        
        dataStore.setFilteredMetrics(results);
        this.updateDisplay();
        this.updateURL();
    }

    /**
     * Apply filters and update display
     */
    applyFiltersAndUpdate() {
        const searchQuery = document.getElementById('searchInput').value;
        const searchMode = document.getElementById('searchMode').value;
        searchEngine.setMode(searchMode);
        
        let results = dataStore.getAllMetrics();
        
        // Apply search first
        if (searchQuery) {
            results = searchEngine.search(searchQuery, results);
        }
        
        // Then apply filters
        results = filterManager.applyFilters(results);
        
        dataStore.setFilteredMetrics(results);
        this.updateDisplay();
        this.updateURL();
    }

    /**
     * Update display with current filtered metrics
     */
    updateDisplay() {
        const metrics = dataStore.getFilteredMetrics();
        
        // Update virtual scroller
        this.virtualScroller.setItems(metrics);
        
        // Update statistics
        this.updateStatistics();
        
        // Show/hide empty state
        const emptyState = document.getElementById('emptyState');
        const resultsContainer = document.getElementById('resultsContainer');
        
        if (metrics.length === 0) {
            emptyState.style.display = 'flex';
            resultsContainer.style.display = 'none';
        } else {
            emptyState.style.display = 'none';
            resultsContainer.style.display = 'block';
        }
    }

    /**
     * Render metric card
     * @param {Object} metric - Metric data
     * @param {number} index - Index in list
     * @returns {HTMLElement}
     */
    renderMetricCard(metric, index) {
        const card = document.createElement('div');
        card.className = 'metric-card';
        card.dataset.metricId = metric.id;

        // Get search query for highlighting
        const searchQuery = document.getElementById('searchInput').value;

        // Chart indicators
        let chartIcons = '';
        if (metric.lineChart) {
            chartIcons += '<span class="chart-icon" title="Line Chart Support">📈</span>';
        }
        if (metric.barChart) {
            chartIcons += '<span class="chart-icon" title="Bar Chart Support">📊</span>';
        }

        // Badges
        let badges = '';
        if (metric.section) {
            badges += `<span class="badge badge-section">${metric.section}</span>`;
        }
        if (metric.priority) {
            badges += `<span class="badge badge-priority" title="Priority">${metric.priority}</span>`;
        }
        if (metric.architecture) {
            badges += `<span class="badge badge-arch">${metric.architecture}</span>`;
        }
        if (metric.sets.length > 0) {
            badges += `<span class="badge badge-sets">${metric.sets.join(', ')}</span>`;
        }

        card.innerHTML = `
            <div class="metric-header">
                <div class="metric-badges">${badges}</div>
                <div class="chart-indicators">${chartIcons}</div>
            </div>
            <div class="metric-name">${searchEngine.highlightMatches(metric.name, searchQuery)}</div>
            ${metric.description ? `<div class="metric-description">${searchEngine.highlightMatches(metric.description, searchQuery)}</div>` : ''}
            <div class="metric-actions">
                <button class="metric-action-btn" onclick="exportManager.copySingleMetric('${metric.name.replace(/'/g, "\\'")}')">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" stroke-width="2"/>
                        <path d="M5 15H4C2.89543 15 2 14.1046 2 13V4C2 2.89543 2.89543 2 4 2H13C14.1046 2 15 2.89543 15 4V5" stroke="currentColor" stroke-width="2"/>
                    </svg>
                    Copy Name
                </button>
            </div>
        `;

        return card;
    }

    /**
     * Update statistics display
     */
    updateStatistics() {
        const stats = dataStore.getStatistics();
        
        document.getElementById('totalCount').textContent = stats.total.toLocaleString();
        document.getElementById('filteredCount').textContent = stats.filtered.toLocaleString();
    }

    /**
     * Initialize filter dropdowns
     */
    initializeFilters() {
        // Populate section filter
        const sectionFilter = document.getElementById('sectionFilter');
        const sections = dataStore.getUniqueSections();
        
        sections.forEach(section => {
            const option = document.createElement('option');
            option.value = section;
            option.textContent = section;
            sectionFilter.appendChild(option);
        });

        // Populate sets filter
        const setsFilter = document.getElementById('setsFilter');
        const sets = dataStore.getUniqueSets();
        
        // Clear existing checkboxes except "All Sets"
        setsFilter.innerHTML = '';
        
        sets.forEach(set => {
            const label = document.createElement('label');
            label.className = 'checkbox-label';
            label.innerHTML = `
                <input type="checkbox" value="${set}" class="sets-checkbox">
                <span>${set}</span>
            `;
            setsFilter.appendChild(label);
            
            // Add event listener
            const checkbox = label.querySelector('input');
            checkbox.addEventListener('change', () => {
                this.updateSetsFilter();
            });
        });

        // Populate architecture filter
        const archFilter = document.getElementById('archFilter');
        const architectures = dataStore.getUniqueArchitectures();
        
        architectures.forEach(arch => {
            const option = document.createElement('option');
            option.value = arch;
            option.textContent = arch;
            archFilter.appendChild(option);
        });

        // Populate priority filter
        const priorityFilter = document.getElementById('priorityFilter');
        const priorities = dataStore.getUniquePriorities();
        
        priorities.forEach(priority => {
            const option = document.createElement('option');
            option.value = priority;
            option.textContent = priority;
            priorityFilter.appendChild(option);
        });
    }

    /**
     * Update sets filter based on checkboxes
     */
    updateSetsFilter() {
        const checkboxes = document.querySelectorAll('.sets-checkbox:checked');
        const selectedSets = Array.from(checkboxes).map(cb => cb.value);
        
        filterManager.setSets(selectedSets);
        this.applyFiltersAndUpdate();
    }

    /**
     * Reset all filters
     */
    resetFilters() {
        // Reset filter manager
        filterManager.reset();
        
        // Reset UI
        document.getElementById('sectionFilter').value = '';
        document.getElementById('archFilter').value = '';
        document.getElementById('priorityFilter').value = '';
        document.getElementById('filterLineChart').checked = false;
        document.getElementById('filterBarChart').checked = false;
        
        // Uncheck all sets
        document.querySelectorAll('.sets-checkbox').forEach(cb => {
            cb.checked = false;
        });
        
        // Clear search
        document.getElementById('searchInput').value = '';
        searchEngine.clear();
        
        // Update display
        this.performSearch('');
    }

    /**
     * Toggle theme
     */
    toggleTheme() {
        this.currentTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        document.body.className = `theme-${this.currentTheme}`;
        localStorage.setItem('theme', this.currentTheme);
        this.updateURL();
    }

    /**
     * Load theme from localStorage
     */
    loadTheme() {
        const savedTheme = localStorage.getItem('theme') || 'dark';
        this.currentTheme = savedTheme;
        document.body.className = `theme-${this.currentTheme}`;
    }

    /**
     * Show/hide loading indicator
     * @param {boolean} show - Show or hide
     */
    showLoading(show) {
        const indicator = document.getElementById('loadingIndicator');
        indicator.style.display = show ? 'flex' : 'none';
    }

    /**
     * Handle keyboard shortcuts
     * @param {KeyboardEvent} e - Keyboard event
     */
    handleKeyboardShortcut(e) {
        const isCtrlOrCmd = e.ctrlKey || e.metaKey;
        
        // Ctrl/Cmd + F: Focus search
        if (isCtrlOrCmd && e.key === 'f') {
            e.preventDefault();
            document.getElementById('searchInput').focus();
        }
        
        // Ctrl/Cmd + K: Clear search
        if (isCtrlOrCmd && e.key === 'k') {
            e.preventDefault();
            document.getElementById('searchInput').value = '';
            this.handleSearchInput('');
        }
        
        // Escape: Clear filters and search
        if (e.key === 'Escape') {
            this.resetFilters();
        }
        
        // Ctrl/Cmd + E: Export CSV
        if (isCtrlOrCmd && e.key === 'e') {
            e.preventDefault();
            exportManager.exportToCSV(dataStore.getFilteredMetrics());
        }
        
        // Ctrl/Cmd + J: Export JSON
        if (isCtrlOrCmd && e.key === 'j') {
            e.preventDefault();
            exportManager.exportToJSON(dataStore.getFilteredMetrics());
        }
        
        // Ctrl/Cmd + D: Toggle theme
        if (isCtrlOrCmd && e.key === 'd') {
            e.preventDefault();
            this.toggleTheme();
        }
        
        // ?: Show help
        if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
            document.getElementById('helpModal').style.display = 'flex';
        }
    }

    /**
     * Update URL with current state
     */
    updateURL() {
        const state = {
            search: document.getElementById('searchInput').value,
            searchMode: document.getElementById('searchMode').value,
            filters: filterManager.getActiveFiltersSummary(),
            theme: this.currentTheme
        };

        const url = exportManager.generateShareableURL(state);
        window.history.replaceState(state, '', url);
    }

    /**
     * Load state from URL parameters
     */
    loadFromURL() {
        const params = new URLSearchParams(window.location.search);
        
        // Load search query
        const query = params.get('q');
        if (query) {
            document.getElementById('searchInput').value = query;
        }
        
        // Load search mode
        const mode = params.get('mode');
        if (mode) {
            document.getElementById('searchMode').value = mode;
            searchEngine.setMode(mode);
        }
        
        // Load filters
        filterManager.fromURLParams(params);
        
        // Load theme
        const theme = params.get('theme');
        if (theme && (theme === 'dark' || theme === 'light')) {
            this.currentTheme = theme;
            document.body.className = `theme-${this.currentTheme}`;
        }
    }

    /**
     * Show file upload section when automatic loading fails
     */
    showFileUpload() {
        const fileUploadSection = document.getElementById('fileUploadSection');
        const fileInput = document.getElementById('csvFileInput');
        
        if (fileUploadSection) {
            fileUploadSection.style.display = 'block';
            
            // Add file input handler
            fileInput.addEventListener('change', async (e) => {
                const file = e.target.files[0];
                if (file) {
                    await this.loadFromFile(file);
                }
            });
        }
        
        exportManager.showToast('Please select the CSV file manually', 'warning');
    }

    /**
     * Load data from file input
     * @param {File} file - Selected file
     */
    async loadFromFile(file) {
        this.showLoading(true);
        
        try {
            await dataStore.loadFromFile(file);
            
            // Hide file upload section
            const fileUploadSection = document.getElementById('fileUploadSection');
            if (fileUploadSection) {
                fileUploadSection.style.display = 'none';
            }
            
            // Initialize filters
            this.initializeFilters();
            
            // Update display
            this.updateDisplay();
            
            this.showLoading(false);
            exportManager.showToast('Data loaded successfully!', 'success');
        } catch (error) {
            console.error('Failed to load file:', error);
            this.showLoading(false);
            exportManager.showToast('Failed to load file. Please try again.', 'error');
        }
    }
}

// Create singleton instance
const uiController = new UIController();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIController;
}

// Made with Bob
