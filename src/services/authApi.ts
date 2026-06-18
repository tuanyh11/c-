import api from '#/lib/axios'
import type { AuthResponse, LoginForm, RegisterForm } from '#/types'

export async function loginApi(data: LoginForm): Promise<AuthResponse> {
  return api.post<AuthResponse>('/auth/login', data)
}

export async function registerApi(data: RegisterForm): Promise<AuthResponse> {
  return api.post<AuthResponse>('/auth/register', data)
}

export async function logoutApi(): Promise<void> {
  return api.delete<void>('/auth/logout')
}
