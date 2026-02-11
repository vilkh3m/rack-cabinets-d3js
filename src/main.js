// ─── Main Application Bootstrap ──────────────────────────────────────────────

import { setData, loadFromLocalStorage, clearLocalStorage, toggleEditMode, isEditMode, dispatch, getRacks } from './state.js';
import { initTooltip } from './tooltip.js';
import { initAlerts, toggleAlertLog } from './alerts.js';
import { initHistory, toggleHistoryPanel } from './history.js';
import { initDatacenter, zoomToFit, resetZoom, zoomToRack } from './datacenter.js';
import { exportPNG, exportPDF } from './export.js';

async function init() {
  try {
    // Load data — merge localStorage overrides with original JSON
    const saved = loadFromLocalStorage();
    if (saved) {
      setData(saved);
    } else {
      const data = await d3.json('data/servers.json');
      setData(data);
    }

    // Initialize modules
    initTooltip();
    initHistory();
    initAlerts();

    // Initialize the datacenter visualization
    initDatacenter('#viewport');

    // Wire up toolbar buttons
    setupToolbar();

    // Build rack selector
    buildRackSelector();

    // Listen for data changes to update rack selector
    dispatch.on('dataChange.main', () => {
      buildRackSelector();
    });

    console.log('Rack Visualizer initialized successfully');
  } catch (err) {
    console.error('Failed to initialize:', err);
    document.getElementById('viewport').innerHTML = `
      <div style="color:#e74c3c;padding:40px;font-family:system-ui;text-align:center;">
        <h2>Failed to load datacenter data</h2>
        <p>${err.message}</p>
        <p>Make sure you're serving this from an HTTP server (not file://)</p>
      </div>
    `;
  }
}

function setupToolbar() {
  // Zoom controls
  d3.select('#btn-zoom-fit').on('click', () => zoomToFit(true));
  d3.select('#btn-zoom-reset').on('click', () => resetZoom());

  // Edit mode toggle
  d3.select('#btn-edit-mode').on('click', function () {
    const active = toggleEditMode();
    d3.select(this).classed('active', active);
    d3.select(this).select('.btn-text').text(active ? 'Edit: ON' : 'Edit: OFF');
  });

  // Export buttons
  d3.select('#btn-export-png').on('click', () => exportPNG());
  d3.select('#btn-export-pdf').on('click', () => exportPDF());

  // Panel toggles
  d3.select('#btn-history').on('click', function () {
    const visible = toggleHistoryPanel();
    d3.select(this).classed('active', visible);
    // Close alert log if history opens
    if (visible) {
      d3.select('#alert-log-panel').classed('visible', false);
      d3.select('#btn-alerts').classed('active', false);
    }
  });

  d3.select('#btn-alerts').on('click', function () {
    const visible = toggleAlertLog();
    d3.select(this).classed('active', visible);
    // Close history if alert log opens
    if (visible) {
      d3.select('#history-panel').classed('visible', false);
      d3.select('#btn-history').classed('active', false);
    }
  });

  // Reset data
  d3.select('#btn-reset-data').on('click', async () => {
    if (confirm('Reset all changes and reload original data?')) {
      clearLocalStorage();
      const data = await d3.json('data/servers.json');
      setData(data);
    }
  });
}

function buildRackSelector() {
  const racks = getRacks();
  const selector = d3.select('#rack-selector');
  if (selector.empty()) return;

  selector.selectAll('option.rack-option').remove();

  racks.forEach(rack => {
    selector.append('option')
      .attr('class', 'rack-option')
      .attr('value', rack.id)
      .text(rack.label);
  });

  selector.on('change', function () {
    const rackId = this.value;
    if (rackId === 'all') {
      zoomToFit(true);
    } else {
      const rack = racks.find(r => r.id === rackId);
      if (rack) zoomToRack(rack);
    }
  });
}

// Boot
init();
