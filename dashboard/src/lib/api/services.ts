import type { DashboardService } from '@albayan/shared';
import { request } from './client';

export const servicesApi = {
  services: () => request<DashboardService[]>('/admin/services'),
  saveService: (id: number | null, body: unknown) =>
    request<DashboardService>(id ? `/admin/services/${id}` : '/admin/services', { method: id ? 'PUT' : 'POST', body }),
  deleteService: (id: number) => request<null>(`/admin/services/${id}`, { method: 'DELETE' }),
};
