// ─── Tooltip Module ──────────────────────────────────────────────────────────

import { STATUS_COLORS, STATUS_LABELS, SERVER_TYPE_ICONS, TOOLTIP_OFFSET_X, TOOLTIP_OFFSET_Y } from './config.js';

let tooltipEl = null;

export function initTooltip() {
  tooltipEl = d3.select('#tooltip');
  if (tooltipEl.empty()) {
    tooltipEl = d3.select('body')
      .append('div')
      .attr('id', 'tooltip')
      .classed('tooltip', true)
      .style('opacity', 0);
  }
}

export function showTooltip(event, server) {
  if (!tooltipEl) return;

  const icon = SERVER_TYPE_ICONS[server.type] || SERVER_TYPE_ICONS['default'];
  const statusColor = STATUS_COLORS[server.status] || '#999';
  const statusLabel = STATUS_LABELS[server.status] || server.status;

  const cpuBarColor = server.cpu > 90 ? '#e74c3c' : server.cpu > 70 ? '#f39c12' : '#2ecc71';
  const memBarColor = server.memory > 90 ? '#e74c3c' : server.memory > 70 ? '#f39c12' : '#2ecc71';

  tooltipEl.html(`
    <div class="tooltip-header">
      <span class="tooltip-icon">${icon}</span>
      <span class="tooltip-name">${server.name}</span>
      <span class="tooltip-status" style="background:${statusColor}">${statusLabel}</span>
    </div>
    <div class="tooltip-body">
      <div class="tooltip-row">
        <span class="tooltip-label">Type:</span>
        <span class="tooltip-value">${server.type}</span>
      </div>
      <div class="tooltip-row">
        <span class="tooltip-label">IP:</span>
        <span class="tooltip-value">${server.ip}</span>
      </div>
      <div class="tooltip-row">
        <span class="tooltip-label">OS:</span>
        <span class="tooltip-value">${server.os}</span>
      </div>
      <div class="tooltip-row">
        <span class="tooltip-label">Owner:</span>
        <span class="tooltip-value">${server.owner}</span>
      </div>
      <div class="tooltip-row">
        <span class="tooltip-label">Position:</span>
        <span class="tooltip-value">U${server.startU}–U${server.startU + server.sizeU - 1} (${server.sizeU}U)</span>
      </div>
      <div class="tooltip-metric">
        <span class="tooltip-label">CPU:</span>
        <div class="tooltip-bar">
          <div class="tooltip-bar-fill" style="width:${server.cpu}%;background:${cpuBarColor}"></div>
        </div>
        <span class="tooltip-pct">${server.cpu}%</span>
      </div>
      <div class="tooltip-metric">
        <span class="tooltip-label">Memory:</span>
        <div class="tooltip-bar">
          <div class="tooltip-bar-fill" style="width:${server.memory}%;background:${memBarColor}"></div>
        </div>
        <span class="tooltip-pct">${server.memory}%</span>
      </div>
      ${server.notes ? `<div class="tooltip-notes">${server.notes}</div>` : ''}
    </div>
  `);

  const ttNode = tooltipEl.node();
  const ttWidth = ttNode.offsetWidth;
  const ttHeight = ttNode.offsetHeight;
  const pageWidth = window.innerWidth;
  const pageHeight = window.innerHeight;

  let x = event.pageX + TOOLTIP_OFFSET_X;
  let y = event.pageY + TOOLTIP_OFFSET_Y;

  // Keep tooltip within viewport
  if (x + ttWidth > pageWidth - 10) {
    x = event.pageX - ttWidth - TOOLTIP_OFFSET_X;
  }
  if (y + ttHeight > pageHeight - 10) {
    y = event.pageY - ttHeight - TOOLTIP_OFFSET_Y;
  }

  tooltipEl
    .style('left', x + 'px')
    .style('top', y + 'px')
    .transition()
    .duration(150)
    .style('opacity', 1);
}

export function moveTooltip(event) {
  if (!tooltipEl) return;

  const ttNode = tooltipEl.node();
  const ttWidth = ttNode.offsetWidth;
  const ttHeight = ttNode.offsetHeight;
  const pageWidth = window.innerWidth;
  const pageHeight = window.innerHeight;

  let x = event.pageX + TOOLTIP_OFFSET_X;
  let y = event.pageY + TOOLTIP_OFFSET_Y;

  if (x + ttWidth > pageWidth - 10) {
    x = event.pageX - ttWidth - TOOLTIP_OFFSET_X;
  }
  if (y + ttHeight > pageHeight - 10) {
    y = event.pageY - ttHeight - TOOLTIP_OFFSET_Y;
  }

  tooltipEl
    .style('left', x + 'px')
    .style('top', y + 'px');
}

export function hideTooltip() {
  if (!tooltipEl) return;
  tooltipEl
    .transition()
    .duration(200)
    .style('opacity', 0)
    .on('end', function () {
      d3.select(this).style('left', '-9999px');
    });
}
