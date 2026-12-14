import { Setting, SETTING_DEFS, SettingKey } from '../models';

export async function getSettings(onlyPublic = false): Promise<Record<string, string>> {
  const rows = await Setting.findAll();
  const stored = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  const out: Record<string, string> = {};
  for (const [k, def] of Object.entries(SETTING_DEFS)) {
    if (onlyPublic && !def.public) continue;
    out[k] = stored[k] ?? def.default;
  }
  return out;
}

export async function saveSettings(values: Partial<Record<SettingKey, string>>) {
  for (const [key, value] of Object.entries(values)) {
    if (!(key in SETTING_DEFS)) continue;
    await Setting.upsert({ key, value: value ?? '' });
  }
}
