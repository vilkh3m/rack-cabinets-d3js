# RackViz — Datacenter Rack Visualizer

A modern, interactive web application for visualizing and managing server rack layouts in datacenters. Built with D3.js v7 and vanilla JavaScript, featuring drag & drop editing, real-time status monitoring, and comprehensive export capabilities.

![RackViz Screenshot](https://img.shields.io/badge/D3.js-v7-orange) ![License](https://img.shields.io/badge/license-MIT-blue)

## ✨ Features

### Core Visualization
- **Interactive Datacenter Floor View** — Multiple racks displayed in a grid layout with zoom/pan navigation
- **Semantic Zooming** — Automatically switches between simplified overview and detailed rack view based on zoom level
- **42U Server Racks** — Standard 42U rack units with numbered U-slots
- **Color-Coded Status** — Servers color-coded by status (online/green, offline/red, warning/amber, maintenance/blue)
- **Real-Time Utilization** — Rack capacity percentages displayed on each rack

### Interactive Features
- **Rich Tooltips** — Hover over any server to see detailed information:
  - Server name, type, IP address, OS
  - CPU and memory usage with visual progress bars
  - Owner team, location (U-slots), and notes
- **Drag & Drop Editing** — Toggle edit mode to move servers between U-slots
  - Snap-to-grid positioning
  - Collision detection prevents overlapping
  - Visual feedback with ghost preview during drag
- **Right-Click Context Menu** — Quick status changes via context menu

### Status Management
- **Status Change History** — Track all status changes over time
  - Chronological log with timestamps
  - From/To status visualization
  - User attribution for each change
- **Quick Status Toggle** — One-click status changes from the history panel
- **Persistent Storage** — All changes automatically saved to browser localStorage

### Alerts & Notifications
- **Real-Time Toast Notifications** — Automatic alerts for:
  - Servers going offline (critical)
  - Servers entering warning state
  - Server relocations
  - Status recoveries
- **Alert Log** — Comprehensive history of all alerts with severity levels
- **Auto-Dismiss** — Notifications automatically fade after 6 seconds

### Export Capabilities
- **PNG Export** — High-resolution PNG images (2× retina quality)
- **PDF Export** — Vector-quality PDF documents (preserves SVG sharpness)
- **One-Click Export** — Export current datacenter view with a single click

### Data Management
- **JSON Data Source** — Server and rack data stored in separate JSON file
- **Easy Customization** — Simple JSON schema for adding/editing servers
- **Reset Functionality** — One-click reset to restore original data

## 🚀 Quick Start

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- A local HTTP server (required for ES modules and JSON loading)

### Installation

1. **Clone or download** this repository

2. **Start a local HTTP server** in the project directory:

   ```bash
   # Using Python 3
   python3 -m http.server 8080

   # Or using Python 2
   python -m SimpleHTTPServer 8080

   # Or using Node.js (npx)
   npx serve -p 8080

   # Or using PHP
   php -S localhost:8080
   ```

3. **Open your browser** and navigate to:
   ```
   http://localhost:8080
   ```

That's it! No build process, no npm install, no dependencies to manage.

## 📖 Usage Guide

### Navigation
- **Zoom In/Out** — Scroll wheel or trackpad pinch gesture
- **Pan** — Click and drag on empty space
- **Zoom to Fit** — Click the "Fit All" button (⊞)
- **Reset View** — Click the "Reset" button (↻)
- **Focus Rack** — Select a rack from the dropdown menu to zoom directly to it

### Editing Servers
1. Click the **"Edit: OFF"** button to enable editing mode (turns blue when active)
2. **Drag any server** vertically within its rack to reposition it
3. The server will **snap to the nearest valid U-slot**
4. **Green ghost** = valid position, **Red ghost** = collision detected
5. Release to place (invalid drops animate back to original position)

### Changing Server Status
**Method 1 — Context Menu:**
1. Right-click any server
2. Select new status from the menu
3. Alert appears confirming the change

**Method 2 — History Panel:**
1. Click any server to select it
2. Open the History panel (📋 button)
3. Click one of the status buttons at the top

### Viewing History
1. Click the **History button** (📋) to open the status history panel
2. Click any server to view its change log
3. History shows timestamp, from/to status, and user

### Managing Alerts
1. Toast notifications appear automatically in the top-right
2. Click the **× button** on a toast to dismiss it
3. Click the **Alerts button** (🔔) to view the full alert log

### Exporting
- **PNG Export** — Click the 🖼️ button to download a PNG image (2× resolution for retina displays)
- **PDF Export** — Click the 📄 button to download a vector PDF (scales perfectly, no pixelation)

### Resetting Data
- Click the **Reset Data button** (🗑️) to clear all changes and reload the original data from `data/servers.json`

## 📁 Project Structure

```
rack2/
├── index.html              # Main application entry point
├── style.css              # All styling (dark theme, responsive layout)
├── README.md              # This file
├── data/
│   └── servers.json       # Server and rack configuration data
└── src/
    ├── main.js            # Application bootstrap and initialization
    ├── config.js          # Configuration constants and scales
    ├── state.js           # Centralized state management with event bus
    ├── utils.js           # Utility functions (snap-to-grid, collision detection)
    ├── datacenter.js      # Datacenter floor view with zoom/pan
    ├── rack.js            # Individual rack rendering
    ├── server.js          # Server rectangle rendering
    ├── drag.js            # Drag & drop behavior
    ├── tooltip.js         # Tooltip display logic
    ├── history.js         # Status change history tracking
    ├── alerts.js          # Alert and notification system
    └── export.js          # PNG/PDF export functionality
```

## 🔧 Data Schema

The `data/servers.json` file contains all datacenter configuration. Here's the schema:

```json
{
  "datacenter": {
    "name": "DC-East-01",
    "location": "New York, NY",
    "rows": 2,
    "cols": 3
  },
  "racks": [
    {
      "id": "rack-A1",
      "label": "Rack A1",
      "row": 0,
      "col": 0,
      "totalU": 42,
      "servers": [
        {
          "id": "srv-001",
          "name": "web-prod-01",
          "startU": 1,
          "sizeU": 2,
          "status": "online",
          "type": "Web Server",
          "cpu": 45,
          "memory": 72,
          "ip": "10.0.1.10",
          "os": "Ubuntu 24.04 LTS",
          "owner": "Platform Team",
          "notes": "Primary web frontend",
          "history": []
        }
      ]
    }
  ]
}
```

### Field Descriptions

| Field | Type | Description |
|---|---|---|
| `id` | string | Unique identifier (required) |
| `name` | string | Display name (required) |
| `startU` | number | Starting U-slot (1-42, required) |
| `sizeU` | number | Height in U-slots (1, 2, 4, etc., required) |
| `status` | string | "online", "offline", "warning", or "maintenance" (required) |
| `type` | string | Server type/category |
| `cpu` | number | CPU usage percentage (0-100) |
| `memory` | number | Memory usage percentage (0-100) |
| `ip` | string | IP address |
| `os` | string | Operating system |
| `owner` | string | Team or person responsible |
| `notes` | string | Additional information |
| `history` | array | Status change history (auto-populated) |

## 🎨 Customization

### Adding New Servers

Edit `data/servers.json` and add a server object to a rack's `servers` array:

```json
{
  "id": "srv-new",
  "name": "new-server",
  "startU": 25,
  "sizeU": 2,
  "status": "online",
  "type": "Application Server",
  "cpu": 30,
  "memory": 50,
  "ip": "10.0.1.50",
  "os": "Ubuntu 24.04 LTS",
  "owner": "DevOps Team",
  "notes": "New application server",
  "history": []
}
```

### Changing Colors

Edit `src/config.js` to customize status colors:

```javascript
export const STATUS_COLORS = {
  online: '#2ecc71',    // Green
  offline: '#e74c3c',   // Red
  warning: '#f39c12',   // Amber
  maintenance: '#3498db' // Blue
};
```

### Adjusting Rack Dimensions

Edit `src/config.js`:

```javascript
export const U_HEIGHT = 18;        // Height per U-slot in pixels
export const RACK_WIDTH = 300;     // Rack width in pixels
export const MAX_U = 42;           // Total U-slots per rack
```

## 🛠️ Technology Stack

- **[D3.js v7](https://d3js.org/)** — Data-driven visualization and interaction
  - `d3-selection` — DOM manipulation and data binding
  - `d3-drag` — Drag & drop behavior
  - `d3-zoom` — Zoom and pan interactions
  - `d3-scale` — Color and position scales
  - `d3-transition` — Smooth animations
  - `d3-dispatch` — Custom event bus
- **Vanilla JavaScript (ES6 Modules)** — No frameworks, pure JS
- **[jsPDF](https://github.com/parallax/jsPDF)** — PDF generation
- **[svg2pdf.js](https://github.com/yWorks/svg2pdf.js)** — SVG to PDF conversion
- **CSS3** — Modern styling with flexbox, grid, and animations
- **SVG** — Scalable vector graphics for rack visualization

## 🌐 Browser Support

- ✅ Chrome/Edge 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Opera 76+

Requires support for ES6 modules, SVG, and modern CSS features.

## 📝 Development Notes

### No Build Process
This project intentionally uses no build tools, bundlers, or transpilers. Everything runs directly in the browser using:
- ES6 modules via `<script type="module">`
- D3.js and PDF libraries loaded from CDN
- Native browser APIs

### State Management
Uses a centralized state module (`src/state.js`) with `d3.dispatch` as an event bus for loose coupling between modules.

### localStorage Persistence
All server position and status changes are automatically saved to the browser's localStorage and restored on page load.

## 🤝 Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is [MIT Licensed](LICENSE). Feel free to use it for personal or commercial projects.

## 🙏 Acknowledgments

- Built with [D3.js](https://d3js.org/) by Mike Bostock
- PDF export powered by [jsPDF](https://github.com/parallax/jsPDF) and [svg2pdf.js](https://github.com/yWorks/svg2pdf.js)
- Icon emojis from Unicode standard

## 📧 Contact

For questions, issues, or feature requests, please open an issue on GitHub.

---
