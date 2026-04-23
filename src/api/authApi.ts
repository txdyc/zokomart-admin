import {http} from './http';
import type {AdminCurrentUserResponse, AdminLoginRequest, AdminLoginResponse} from './contracts';

export function loginAdmin(payload: AdminLoginRequest) {
  return http<AdminLoginResponse>('/admin/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function logoutAdmin() {
  return http<void>('/admin/auth/logout', {
    method: 'POST',
  });
}

export function getCurrentAdmin() {
  return http<AdminCurrentUserResponse>('/admin/auth/me');
}
