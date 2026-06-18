export type ConvType = 'Private' | 'Group'

export interface User {
  id: number
  name: string
  email: string
  avatar?: string
  hasConversation?: boolean
  isMe?: boolean
}

export interface Conversation {
  id: number
  type: ConvType
  updatedAt: string
  users: User[]
  lastMessage?: string
  name?: string
  avatar?: string
  unreadCount?: number
}

export interface Reaction {
  id: number
  emoji: string
  userId: number
  messageId: number
  userName?: string
}

export interface MessageRead {
  userId: number
}

export interface Message {
  id: number
  content: string
  senderId: number
  createdAt: string
  isMe?: boolean
  senderName?: string
  conversationId?: number
  reactions?: Reaction[]
  reads?: MessageRead[]
}

export interface SentMessageResult {
  conversationId: number
}

export interface PagedResult<T> {
  data: T[]
  nextCursor?: string
  hasMore: boolean
}

export interface LoginForm {
  email: string
  password: string
}

export interface RegisterForm {
  name: string
  email: string
  password: string
}

export interface AuthResponse {
  name: string
  email: string
  role?: string
}
