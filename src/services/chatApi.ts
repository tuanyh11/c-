import api from '#/lib/axios'
import type { Conversation, Message, SentMessageResult, PagedResult } from '#/types'

export async function getConversations(cursor?: string): Promise<PagedResult<Conversation>> {
  const url = cursor ? `/chat/conversation?cursor=${encodeURIComponent(cursor)}` : '/chat/conversation'
  return api.get<PagedResult<Conversation>>(url)
}

export async function getConversationMessages(conversationId: number, cursor?: string): Promise<PagedResult<Message>> {
  const url = cursor ? `/chat/${conversationId}?cursor=${encodeURIComponent(cursor)}` : `/chat/${conversationId}`
  return api.get<PagedResult<Message>>(url)
}

export async function sendMessage(data: {
  content: string
  receiverId?: number
  conversationId?: number
}): Promise<SentMessageResult> {
  return api.post<SentMessageResult>('/chat/send-message', data)
}

export async function createGroup(name: string, userIds: number[]): Promise<Conversation> {
  return api.post<Conversation>('/chat/group', { name, userIds }) as any
}

export async function addMember(conversationId: number, userId: number): Promise<void> {
  return api.post<void>(`/chat/conversation/${conversationId}/add-member`, { userId }) as any
}

export async function updateGroupSettings(conversationId: number, name: string, avatar: string): Promise<Conversation> {
  return api.put<Conversation>(`/chat/conversation/${conversationId}/settings`, { name, avatar }) as any
}

export async function leaveGroup(conversationId: number): Promise<void> {
  return api.post<void>(`/chat/conversation/${conversationId}/leave`) as any
}
