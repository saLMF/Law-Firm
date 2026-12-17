import type { SiteSettings } from '@albayan/shared';
import { request } from './client';

export const settingsApi = {
  settings: () => request<SiteSettings>('/admin/settings'),
  saveSettings: (body: SiteSettings) => request<SiteSettings>('/admin/settings', { method: 'PUT', body }),
};
