const SETTINGS_KEY = "staff-logbook-settings";

export type AppSettings = {
  defaultIntake?: number;
  defaultStudentsEligible?: number;
  programs?: Array<{ name: string; intake?: number; studentsEligible?: number }>;
};

export function getSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as AppSettings;
  } catch {
    return {};
  }
}

export function saveSettings(s: AppSettings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}

export function getNumber(key: keyof AppSettings, fallback = 100): number {
  const s = getSettings();
  const v = s[key] as number | undefined;
  return typeof v === "number" && !isNaN(v) ? v : fallback;
}
