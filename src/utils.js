// ─── Utility Functions ───────────────────────────────────────────────────────

import { U_HEIGHT, MAX_U, RACK_LABEL_HEIGHT, U_LABEL_WIDTH, SERVER_PADDING } from './config.js';

/**
 * Generate a unique ID
 */
export function generateId() {
  return 'srv-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
}

/**
 * Snap a Y pixel position to the nearest U slot
 * @param {number} y - Y position in pixels (relative to rack content area)
 * @returns {number} U number (1-based)
 */
export function snapToU(y) {
  const u = Math.round(y / U_HEIGHT) + 1;
  return Math.max(1, Math.min(u, MAX_U));
}

/**
 * Get Y pixel position for a given U slot
 * @param {number} u - U number (1-based)
 * @returns {number} Y position in pixels
 */
export function uToY(u) {
  return (u - 1) * U_HEIGHT;
}

/**
 * Check if two server ranges overlap
 * @param {number} startA - Start U of server A
 * @param {number} sizeA - Size in U of server A
 * @param {number} startB - Start U of server B
 * @param {number} sizeB - Size in U of server B
 * @returns {boolean}
 */
export function rangesOverlap(startA, sizeA, startB, sizeB) {
  const endA = startA + sizeA - 1;
  const endB = startB + sizeB - 1;
  return startA <= endB && startB <= endA;
}

/**
 * Check if a server can be placed at a given U position in a rack
 * @param {Object} rack - Rack data object
 * @param {string} serverId - ID of the server being moved
 * @param {number} targetU - Target U position
 * @param {number} sizeU - Server size in U
 * @returns {boolean}
 */
export function canPlaceServer(rack, serverId, targetU, sizeU) {
  // Check bounds
  if (targetU < 1 || targetU + sizeU - 1 > rack.totalU) {
    return false;
  }

  // Check collision with other servers
  for (const server of rack.servers) {
    if (server.id === serverId) continue;
    if (rangesOverlap(targetU, sizeU, server.startU, server.sizeU)) {
      return false;
    }
  }

  return true;
}

/**
 * Calculate rack utilization percentage
 * @param {Object} rack - Rack data object
 * @returns {number} Utilization percentage (0-100)
 */
export function rackUtilization(rack) {
  const usedUs = rack.servers.reduce((sum, s) => sum + s.sizeU, 0);
  return Math.round((usedUs / rack.totalU) * 100);
}

/**
 * Get the worst status among servers in a rack (for floor overview)
 * @param {Object} rack - Rack data object
 * @returns {string} Worst status
 */
export function worstStatus(rack) {
  const priority = { offline: 0, warning: 1, maintenance: 2, online: 3 };
  let worst = 'online';
  for (const s of rack.servers) {
    if ((priority[s.status] ?? 3) < (priority[worst] ?? 3)) {
      worst = s.status;
    }
  }
  return worst;
}

/**
 * Format a timestamp to a readable date/time string
 * @param {string} iso - ISO 8601 timestamp
 * @returns {string}
 */
export function formatTimestamp(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

/**
 * Deep clone an object (JSON safe)
 */
export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Clamp a number between min and max
 */
export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
