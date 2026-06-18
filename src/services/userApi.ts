import api from '#/lib/axios'
import type { User } from '#/types'

export async function searchUsers(query: string, limit: number = 10): Promise<User[]> {
  return api.get<User[]>(`/user/search?q=${query}&limit=${limit}`)
}

export async function updateProfile(name: string, avatar: string): Promise<User> {
  return api.put<User>('/user/profile', { name, avatar })
}

export async function getMe(): Promise<User> {
  return api.get<User>('/user/me')
}
