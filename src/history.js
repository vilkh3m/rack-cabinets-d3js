// ─── Status Change History Module ────────────────────────────────────────────

import { STATUS_COLORS, STATUS_LABELS } from './config.js';
import { dispatch, getServer, changeServerStatus, setSelectedServer } from './state.js';
import { formatTimestamp } from './utils.js';

let historyPanel = null;
let contextMenu = null;

export function initHistory() {
  historyPanel = d3.select('#history-panel');
  contextMenu = d3.select('#context-menu');

  // Update history panel when a server is selected
  dispatch.on('selectionChange.history', (serverId) => {
    if (serverId) {
      renderHistoryPanel(serverId);
    }
  });

  // Update history panel when history changes
  dispatch.on('historyUpdate.history', ({ server }) => {
    renderHistoryPanel(server.id);
  });

  // Close context menu on click elsewhere
  d3.select('body').on('click.contextMenu', () => {
    hideContextMenu();
  });
}

export function renderHistoryPanel(serverId) {
  if (!historyPanel || historyPanel.empty()) return;

  const result = getServer(serverId);
  if (!result) {
    historyPanel.select('.history-content').html('<p class="history-empty">No server selected</p>');
    return;
  }

  const { server, rack } = result;
  const content = historyPanel.select('.history-content');

  content.html('');

  // Server info header
  content.append('div')
    .attr('class', 'history-server-info')
    .html(`
      <h3>${server.name}</h3>
      <div class="history-server-meta">
        <span class="history-rack-label">${rack.label}</span>
        <span class="history-position">U${server.startU}–U${server.startU + server.sizeU - 1}</span>
        <span class="history-status-badge" style="background:${STATUS_COLORS[server.status]}">
          ${STATUS_LABELS[server.status]}
        </span>
      </div>
    `);

  // Status change buttons
  const statusBar = content.append('div').attr('class', 'history-status-bar');
  statusBar.append('span').attr('class', 'history-label').text('Change Status:');

  const statuses = ['online', 'warning', 'maintenance', 'offline'];
  statuses.forEach(status => {
    statusBar.append('button')
      .attr('class', `status-btn status-btn-${status}`)
      .classed('active', server.status === status)
      .style('background', STATUS_COLORS[status])
      .text(STATUS_LABELS[status])
      .on('click', () => {
        changeServerStatus(server.id, status);
      });
  });

  // History entries
  const historyList = content.append('div').attr('class', 'history-list');

  if (!server.history || server.history.length === 0) {
    historyList.append('p')
      .attr('class', 'history-empty')
      .text('No status changes recorded');
    return;
  }

  const entries = historyList.selectAll('.history-entry')
    .data(server.history)
    .enter()
    .append('div')
    .attr('class', 'history-entry');

  entries.append('div')
    .attr('class', 'history-entry-time')
    .text(d => formatTimestamp(d.timestamp));

  entries.append('div')
    .attr('class', 'history-entry-change')
    .html(d => `
      <span class="history-badge" style="background:${STATUS_COLORS[d.fromStatus]}">${STATUS_LABELS[d.fromStatus]}</span>
      <span class="history-arrow">→</span>
      <span class="history-badge" style="background:${STATUS_COLORS[d.toStatus]}">${STATUS_LABELS[d.toStatus]}</span>
    `);

  entries.append('div')
    .attr('class', 'history-entry-user')
    .text(d => `by ${d.user}`);
}

export function showContextMenu(event, server) {
  event.preventDefault();
  event.stopPropagation();

  if (!contextMenu) {
    contextMenu = d3.select('#context-menu');
  }

  const statuses = ['online', 'warning', 'maintenance', 'offline'];

  contextMenu.html('');
  contextMenu.append('div')
    .attr('class', 'context-menu-header')
    .text(server.name);

  statuses.forEach(status => {
    contextMenu.append('div')
      .attr('class', 'context-menu-item')
      .classed('context-menu-active', server.status === status)
      .html(`
        <span class="context-menu-dot" style="background:${STATUS_COLORS[status]}"></span>
        Set ${STATUS_LABELS[status]}
      `)
      .on('click', (e) => {
        e.stopPropagation();
        changeServerStatus(server.id, status);
        hideContextMenu();
      });
  });

  contextMenu.append('div').attr('class', 'context-menu-separator');

  contextMenu.append('div')
    .attr('class', 'context-menu-item')
    .text('📋 View History')
    .on('click', (e) => {
      e.stopPropagation();
      setSelectedServer(server.id);
      showHistoryPanel();
      hideContextMenu();
    });

  // Position
  let x = event.pageX;
  let y = event.pageY;
  contextMenu
    .style('left', x + 'px')
    .style('top', y + 'px')
    .classed('visible', true);

  // Adjust if off-screen
  const node = contextMenu.node();
  const rect = node.getBoundingClientRect();
  if (rect.right > window.innerWidth) {
    x = window.innerWidth - rect.width - 10;
    contextMenu.style('left', x + 'px');
  }
  if (rect.bottom > window.innerHeight) {
    y = window.innerHeight - rect.height - 10;
    contextMenu.style('top', y + 'px');
  }
}

export function hideContextMenu() {
  if (contextMenu) {
    contextMenu.classed('visible', false);
  }
}

export function toggleHistoryPanel() {
  const panel = d3.select('#history-panel');
  const isVisible = panel.classed('visible');
  panel.classed('visible', !isVisible);
  return !isVisible;
}

export function showHistoryPanel() {
  d3.select('#history-panel').classed('visible', true);
}

export function hideHistoryPanel() {
  d3.select('#history-panel').classed('visible', false);
}
