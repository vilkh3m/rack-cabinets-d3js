// ─── Centralized Application State ───────────────────────────────────────────

import { deepClone } from './utils.js';

const dispatch = d3.dispatch(
  'dataChange',
  'statusChange',
  'serverMoved',
  'selectionChange',
  'alert',
  'editModeChange',
  'historyUpdate'
);

const state = {
  data: null,           // Full datacenter data (racks + servers)
  selectedServer: null, // Currently selected server id
  selectedRack: null,   // Currently selected rack id
  editMode: false,      // Whether drag & drop is enabled
  alerts: [],           // Active alerts array
  alertLog: [],         // All past alerts
};

// ─── Persistence ─────────────────────────────────────────────────────────────

const STORAGE_KEY = 'rack2-datacenter-data';

export function saveToLocalStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
  } catch (e) {
    console.warn('Failed to save to localStorage:', e);
  }
}

export function loadFromLocalStorage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (e) {
    console.warn('Failed to load from localStorage:', e);
    return null;
  }
}

export function clearLocalStorage() {
  localStorage.removeItem(STORAGE_KEY);
}

// ─── State Accessors ─────────────────────────────────────────────────────────

export function getData() {
  return state.data;
}

export function setData(data) {
  state.data = data;
  saveToLocalStorage();
  dispatch.call('dataChange', null, data);
}

export function getRacks() {
  return state.data?.racks || [];
}

export function getRack(rackId) {
  return getRacks().find(r => r.id === rackId);
}

export function getServer(serverId) {
  for (const rack of getRacks()) {
    const server = rack.servers.find(s => s.id === serverId);
    if (server) return { server, rack };
  }
  return null;
}

export function getSelectedServer() {
  return state.selectedServer;
}

export function setSelectedServer(serverId) {
  state.selectedServer = serverId;
  dispatch.call('selectionChange', null, serverId);
}

export function getSelectedRack() {
  return state.selectedRack;
}

export function setSelectedRack(rackId) {
  state.selectedRack = rackId;
}

export function isEditMode() {
  return state.editMode;
}

export function toggleEditMode() {
  state.editMode = !state.editMode;
  dispatch.call('editModeChange', null, state.editMode);
  return state.editMode;
}

// ─── Server Operations ──────────────────────────────────────────────────────

export function changeServerStatus(serverId, newStatus, user = 'admin') {
  const result = getServer(serverId);
  if (!result) return;

  const { server } = result;
  const fromStatus = server.status;
  if (fromStatus === newStatus) return;

  server.status = newStatus;

  const historyEntry = {
    timestamp: new Date().toISOString(),
    fromStatus,
    toStatus: newStatus,
    user
  };
  server.history.unshift(historyEntry);

  saveToLocalStorage();
  dispatch.call('statusChange', null, { server, fromStatus, toStatus: newStatus, historyEntry });
  dispatch.call('historyUpdate', null, { server, entry: historyEntry });
  dispatch.call('dataChange', null, state.data);
}

export function moveServer(serverId, targetRackId, targetU) {
  const result = getServer(serverId);
  if (!result) return false;

  const { server, rack: sourceRack } = result;
  const targetRack = getRack(targetRackId);
  if (!targetRack) return false;

  const oldStartU = server.startU;
  const oldRackId = sourceRack.id;

  // If moving to a different rack
  if (sourceRack.id !== targetRackId) {
    sourceRack.servers = sourceRack.servers.filter(s => s.id !== serverId);
    targetRack.servers.push(server);
  }

  server.startU = targetU;
  saveToLocalStorage();

  dispatch.call('serverMoved', null, {
    server,
    fromRack: oldRackId,
    toRack: targetRackId,
    fromU: oldStartU,
    toU: targetU
  });
  dispatch.call('dataChange', null, state.data);

  return true;
}

// ─── Alerts ──────────────────────────────────────────────────────────────────

export function addAlert(alert) {
  const entry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    timestamp: new Date().toISOString(),
    ...alert
  };
  state.alerts.push(entry);
  state.alertLog.push(entry);
  dispatch.call('alert', null, entry);
  return entry;
}

export function dismissAlert(alertId) {
  state.alerts = state.alerts.filter(a => a.id !== alertId);
  dispatch.call('dataChange', null, state.data);
}

export function getAlerts() {
  return state.alerts;
}

export function getAlertLog() {
  return state.alertLog;
}

export function clearAlerts() {
  state.alerts = [];
}

// ─── Dispatch (Event Bus) ────────────────────────────────────────────────────

export { dispatch };
