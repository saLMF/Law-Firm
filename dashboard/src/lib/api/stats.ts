import type { Stats } from '@albayan/shared';
import { request } from './client';

export const statsApi = {
  stats: () => request<Stats>('/admin/stats'),
};
