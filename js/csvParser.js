/**
 * CSV Parser Module
 * Handles parsing of CSV files with proper handling of quoted fields
 */

class CSVParser {
    /**
     * Parse CSV text into array of objects
     * @param {string} csvText - Raw CSV text
     * @returns {Array<Object>} Parsed data as array of objects
     */
    static parse(csvText) {
        const lines = this.splitLines(csvText);
        if (lines.length === 0) return [];

        const headers = this.parseRow(lines[0]);
        const data = [];

        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue; // Skip empty lines

            const values = this.parseRow(line);
            if (values.length === 0) continue;

            const row = {};
            headers.forEach((header, index) => {
                row[header.trim()] = values[index] ? values[index].trim() : '';
            });
            data.push(row);
        }

        return data;
    }

    /**
     * Split CSV text into lines, handling multi-line quoted fields
     * @param {string} text - CSV text
     * @returns {Array<string>} Array of lines
     */
    static splitLines(text) {
        const lines = [];
        let currentLine = '';
        let inQuotes = false;

        for (let i = 0; i < text.length; i++) {
            const char = text[i];
            const nextChar = text[i + 1];

            if (char === '"') {
                if (inQuotes && nextChar === '"') {
                    // Escaped quote
                    currentLine += '"';
                    i++; // Skip next quote
                } else {
                    // Toggle quote state
                    inQuotes = !inQuotes;
                    currentLine += char;
                }
            } else if (char === '\n' && !inQuotes) {
                // End of line (not in quotes)
                if (currentLine.trim()) {
                    lines.push(currentLine);
                }
                currentLine = '';
            } else if (char === '\r') {
                // Skip carriage return
                continue;
            } else {
                currentLine += char;
            }
        }

        // Add last line if exists
        if (currentLine.trim()) {
            lines.push(currentLine);
        }

        return lines;
    }

    /**
     * Parse a single CSV row into array of values
     * @param {string} row - CSV row
     * @returns {Array<string>} Array of values
     */
    static parseRow(row) {
        const values = [];
        let currentValue = '';
        let inQuotes = false;

        for (let i = 0; i < row.length; i++) {
            const char = row[i];
            const nextChar = row[i + 1];

            if (char === '"') {
                if (inQuotes && nextChar === '"') {
                    // Escaped quote
                    currentValue += '"';
                    i++; // Skip next quote
                } else {
                    // Toggle quote state
                    inQuotes = !inQuotes;
                }
            } else if (char === ',' && !inQuotes) {
                // Field separator (not in quotes)
                values.push(currentValue);
                currentValue = '';
            } else {
                currentValue += char;
            }
        }

        // Add last value
        values.push(currentValue);

        return values;
    }

    /**
     * Load and parse CSV file from File object (for file input)
     * @param {File} file - File object
     * @returns {Promise<Array<Object>>} Parsed data
     */
    static async loadFromFile(file) {
        try {
            const text = await file.text();
            return this.parse(text);
        } catch (error) {
            console.error('Error loading file:', error);
            throw error;
        }
    }

    /**
     * Load and parse CSV file from URL
     * @param {string} url - URL to CSV file
     * @param {Function} progressCallback - Optional progress callback
     * @returns {Promise<Array<Object>>} Parsed data
     */
    static async loadFromURL(url, progressCallback = null) {
        try {
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const reader = response.body.getReader();
            const contentLength = +response.headers.get('Content-Length');
            
            let receivedLength = 0;
            let chunks = [];

            while (true) {
                const { done, value } = await reader.read();
                
                if (done) break;
                
                chunks.push(value);
                receivedLength += value.length;
                
                if (progressCallback && contentLength) {
                    const progress = (receivedLength / contentLength) * 100;
                    progressCallback(progress);
                }
            }

            // Concatenate chunks into single Uint8Array
            const chunksAll = new Uint8Array(receivedLength);
            let position = 0;
            for (const chunk of chunks) {
                chunksAll.set(chunk, position);
                position += chunk.length;
            }

            // Decode to string
            const text = new TextDecoder('utf-8').decode(chunksAll);
            
            // Parse CSV
            return this.parse(text);
        } catch (error) {
            console.error('Error loading CSV:', error);
            throw error;
        }
    }

    /**
     * Convert array of objects back to CSV string
     * @param {Array<Object>} data - Data to convert
     * @param {Array<string>} headers - Optional custom headers
     * @returns {string} CSV string
     */
    static toCSV(data, headers = null) {
        if (!data || data.length === 0) return '';

        // Get headers from first object if not provided
        const csvHeaders = headers || Object.keys(data[0]);
        
        // Escape and quote field if needed
        const escapeField = (field) => {
            const str = String(field);
            if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
        };

        // Build CSV
        const rows = [csvHeaders.map(escapeField).join(',')];
        
        for (const row of data) {
            const values = csvHeaders.map(header => escapeField(row[header] || ''));
            rows.push(values.join(','));
        }

        return rows.join('\n');
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CSVParser;
}

// Made with Bob
