# Nsight Compute Metrics Explorer

A web-based tool for searching, filtering, and exploring NVIDIA Nsight Compute performance metrics. This application provides an intuitive interface to browse through thousands of GPU profiling metrics with advanced search and filtering capabilities.

The site is live in: https://pushpakibm-afk.github.io/Metrics-Display/

## What It Does

This tool helps you explore NVIDIA Nsight Compute metrics by:
- **Searching** through 8,000+ GPU performance metrics by name, section, or description
- **Filtering** metrics by section, architecture, metric sets, and chart support
- **Viewing** detailed information about each metric including descriptions and compatibility
- **Exporting** filtered results to CSV or JSON format

## How to Use

### Searching for Metrics

- Type in the search box to find metrics by name, section, or description
- Use the dropdown to search in specific fields (All Fields, Metric Name, Section, or Description)
- Results update instantly as you type

### Filtering Results

Click the "Filters" section to narrow down results by:
- **Section**: Filter by metric category (e.g., C2CLink, Memory, Compute)
- **Sets**: Choose metric sets (detailed, full, roofline, etc.)
- **Architecture**: Filter by GPU architecture (e.g., arch:90, arch:100, arch:103)
- **Chart Support**: Show only metrics that support line or bar charts

### Exporting Data

- Click **Export CSV** to download filtered results as a CSV file
- Click **Export JSON** to download filtered results as a JSON file
- Only the currently visible/filtered metrics will be exported

## About the Data

The application reads from [`metrics_with_sections(final).csv`](metrics_with_sections(final).csv), which contains:
- **Sets**: Metric set classification (detailed, full, roofline, etc.)
- **Section**: Metric category (C2CLink, Memory, Compute, etc.)
- **Name**: The metric identifier used in Nsight Compute
- **Description**: Explanation of what the metric measures
- **Priority**: Metric importance level
- **Graphable**: Whether the metric can be visualized
- **Line chart/Bar Chart**: Supported visualization types

## License

This tool is designed for exploring NVIDIA Nsight Compute metrics data.