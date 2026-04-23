import {http} from './http';
import type {AdminUserDetailResponse, AdminUserListResponse, CreateAdminUserPayload} from './contracts';

export function getAdminUsers() {
  return http<AdminUserListResponse>('/admin/users');
}

export function getAdminUser(userId: string) {
  return http<AdminUserDetailResponse>(`/admin/users/${userId}`);
}

export function createAdminUser(payload: CreateAdminUserPayload) {
  return http<AdminUserDetailResponse>('/admin/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function enableAdminUser(userId: string) {
  return http<AdminUserDetailResponse>(`/admin/users/${userId}/enable`, {
    method: 'POST',
  });
}

export function disableAdminUser(userId: string) {
  return http<AdminUserDetailResponse>(`/admin/users/${userId}/disable`, {
    method: 'POST',
  });
}
