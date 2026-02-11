// ─── Alerts & Notifications Module ───────────────────────────────────────────

import { ALERT_SEVERITY, ALERT_AUTO_DISMISS_MS, MAX_VISIBLE_ALERTS, STATUS_LABELS } from './config.js';
import { dispatch, addAlert, dismissAlert, getAlerts, getAlertLog } from './state.js';
import { formatTimestamp } from './utils.js';

let notificationContainer = null;
let alertLogPanel = null;

export function initAlerts() {
  notificationContainer = d3.select('#notifications');
  alertLogPanel = d3.select('#alert-log-panel');

  // Listen for status changes and generate alerts
  dispatch.on('statusChange.alerts', ({ server, fromStatus, toStatus }) => {
    let severity = 'info';
    let message = '';

    if (toStatus === 'offline') {
      severity = 'critical';
      message = `${server.name} went OFFLINE`;
    } else if (toStatus === 'warning') {
      severity = 'warning';
      message = `${server.name} entered WARNING state`;
    } else if (toStatus === 'maintenance') {
      severity = 'info';
      message = `${server.name} put into MAINTENANCE mode`;
    } else if (toStatus === 'online' && fromStatus === 'offline') {
      severity = 'success';
      message = `${server.name} is back ONLINE`;
    } else if (toStatus === 'online') {
      severity = 'success';
      message = `${server.name} status changed to ONLINE`;
    }

    addAlert({ severity, message, serverId: server.id, serverName: server.name });
  });

  // Listen for server moves
  dispatch.on('serverMoved.alerts', ({ server, fromRack, toRack, fromU, toU }) => {
    const msg = fromRack !== toRack
      ? `${server.name} moved from ${fromRack} U${fromU} to ${toRack} U${toU}`
      : `${server.name} moved from U${fromU} to U${toU}`;
    addAlert({ severity: 'info', message: msg, serverId: server.id, serverName: server.name });
  });

  // Render alerts when new ones arrive
  dispatch.on('alert.ui', (alert) => {
    renderToast(alert);
    renderAlertLog();
  });
}

function renderToast(alert) {
  if (!notificationContainer) return;

  const sev = ALERT_SEVERITY[alert.severity] || ALERT_SEVERITY.info;

  const toast = notificationContainer
    .append('div')
    .attr('class', `toast toast-${alert.severity}`)
    .attr('data-alert-id', alert.id)
    .style('opacity', 0)
    .style('transform', 'translateX(100%)')
    .html(`
      <div class="toast-icon">${sev.icon}</div>
      <div class="toast-content">
        <div class="toast-severity">${sev.label}</div>
        <div class="toast-message">${alert.message}</div>
        <div class="toast-time">${formatTimestamp(alert.timestamp)}</div>
      </div>
      <button class="toast-close" title="Dismiss">&times;</button>
    `);

  // Dismiss button
  toast.select('.toast-close').on('click', () => {
    removeToast(toast, alert.id);
  });

  // Animate in
  toast
    .transition()
    .duration(300)
    .style('opacity', 1)
    .style('transform', 'translateX(0)');

  // Auto-dismiss after timeout
  setTimeout(() => {
    removeToast(toast, alert.id);
  }, ALERT_AUTO_DISMISS_MS);

  // Limit visible toasts
  const toasts = notificationContainer.selectAll('.toast');
  if (toasts.size() > MAX_VISIBLE_ALERTS) {
    const oldest = toasts.nodes()[0];
    removeToast(d3.select(oldest));
  }
}

function removeToast(toastSelection, alertId) {
  toastSelection
    .transition()
    .duration(300)
    .style('opacity', 0)
    .style('transform', 'translateX(100%)')
    .remove();

  if (alertId) {
    dismissAlert(alertId);
  }
}

export function renderAlertLog() {
  if (!alertLogPanel) return;

  const log = getAlertLog().slice().reverse(); // newest first

  const container = alertLogPanel.select('.alert-log-entries');
  if (container.empty()) return;

  const entries = container.selectAll('.alert-log-entry')
    .data(log, d => d.id);

  entries.exit().remove();

  const enter = entries.enter()
    .append('div')
    .attr('class', d => `alert-log-entry alert-log-${d.severity}`);

  enter.append('div')
    .attr('class', 'alert-log-icon')
    .text(d => (ALERT_SEVERITY[d.severity] || ALERT_SEVERITY.info).icon);

  enter.append('div')
    .attr('class', 'alert-log-content')
    .html(d => `
      <div class="alert-log-message">${d.message}</div>
      <div class="alert-log-time">${formatTimestamp(d.timestamp)}</div>
    `);

  // Move new entries to top
  enter.merge(entries).order();
}

export function toggleAlertLog() {
  const panel = d3.select('#alert-log-panel');
  const isVisible = panel.classed('visible');
  panel.classed('visible', !isVisible);
  renderAlertLog();
  return !isVisible;
}
