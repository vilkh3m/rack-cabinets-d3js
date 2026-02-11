// ─── Configuration Constants ─────────────────────────────────────────────────

export const U_HEIGHT = 18;
export const RACK_WIDTH = 300;
export const RACK_LABEL_HEIGHT = 32;
export const U_LABEL_WIDTH = 30;
export const SERVER_PADDING = 2;
export const MAX_U = 42;

export const RACK_TOTAL_HEIGHT = MAX_U * U_HEIGHT + RACK_LABEL_HEIGHT;
export const RACK_TOTAL_WIDTH = RACK_WIDTH + U_LABEL_WIDTH;

// Floor layout
export const RACK_GAP_X = 60;
export const RACK_GAP_Y = 80;
export const FLOOR_PADDING = 80;

// Zoom
export const ZOOM_MIN = 0.2;
export const ZOOM_MAX = 4;
export const SEMANTIC_ZOOM_THRESHOLD = 0.6;

// Tooltip
export const TOOLTIP_OFFSET_X = 15;
export const TOOLTIP_OFFSET_Y = 15;

// Alerts
export const ALERT_AUTO_DISMISS_MS = 6000;
export const MAX_VISIBLE_ALERTS = 5;

// Status color scale
export const STATUS_COLORS = {
  online: '#2ecc71',
  offline: '#e74c3c',
  warning: '#f39c12',
  maintenance: '#3498db'
};

export const STATUS_LABELS = {
  online: 'Online',
  offline: 'Offline',
  warning: 'Warning',
  maintenance: 'Maintenance'
};

// Server type icons (unicode)
export const SERVER_TYPE_ICONS = {
  'Web Server': '🌐',
  'Database Server': '🗄️',
  'API Server': '⚡',
  'Cache Server': '💾',
  'Worker Node': '⚙️',
  'Monitoring': '📊',
  'Storage': '💿',
  'Kubernetes Master': '☸️',
  'Kubernetes Worker': '☸️',
  'Backup Server': '🔒',
  'Firewall': '🛡️',
  'Mail Server': '📧',
  'DNS Server': '🔤',
  'VPN Gateway': '🔐',
  'default': '🖥️'
};

// Alert severity
export const ALERT_SEVERITY = {
  critical: { color: '#e74c3c', icon: '🔴', label: 'Critical' },
  warning: { color: '#f39c12', icon: '🟡', label: 'Warning' },
  info: { color: '#3498db', icon: '🔵', label: 'Info' },
  success: { color: '#2ecc71', icon: '🟢', label: 'Success' }
};
