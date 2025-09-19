 import { LogEntry, STORAGE_KEYS } from "../types/logs";

export function getLogs(): LogEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.logs);
    if (!raw) return [];
    return JSON.parse(raw) as LogEntry[];
  } catch (e) {
    console.error("Failed to parse logs from storage", e);
    return [];
  }
}

export function saveLogs(logs: LogEntry[]) {
  localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(logs));
}

export function addLog(log: LogEntry) {
  const logs = getLogs();
  logs.unshift(log);
  saveLogs(logs);
}

export function removeLog(id: string) {
  const logs = getLogs().filter(l => l.id !== id);
  saveLogs(logs);
}

export function updateLog(updated: LogEntry) {
  const logs = getLogs().map(l => (l.id === updated.id ? updated : l));
  saveLogs(logs);
}
