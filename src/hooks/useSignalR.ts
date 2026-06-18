import { useEffect, useRef, useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { getConnection, startConnection, stopConnection } from '#/lib/signalr'
import type { Message, Reaction } from '#/types'

interface UseSignalROptions {
  onMessageReceived?: (message: Message & { conversationId: number }) => void
  onConversationUpdated?: (data: { conversationId: number; lastMessage: string; updatedAt: string }) => void
  onGroupSettingsUpdated?: (data: { conversationId: number; name: string; avatar: string; updatedAt: string }) => void
  onUserOnline?: (userId: number) => void
  onUserOffline?: (userId: number) => void
  onOnlineUsersList?: (userIds: number[]) => void
  onUserTyping?: (conversationId: number, userId: number, userName: string) => void
  onMessagesReadUpdate?: (conversationId: number, messageIds: number[], userId: number) => void
}

export function useSignalR(options: UseSignalROptions = {}) {
  const queryClient = useQueryClient()
  const optionsRef = useRef(options)
  optionsRef.current = options

  useEffect(() => {
    const connection = getConnection()

    connection.on('ReceiveMessage', (message: Message & { conversationId: number }) => {
      optionsRef.current.onMessageReceived?.(message)
      // Invalidate messages query for this conversation
      queryClient.invalidateQueries({ queryKey: ['messages', message.conversationId] })
    })

    connection.on('ConversationUpdated', (data: { conversationId: number; lastMessage: string; updatedAt: string }) => {
      optionsRef.current.onConversationUpdated?.(data)
      // Invalidate conversations list
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
    })

    connection.on('GroupSettingsUpdated', (data: { conversationId: number; name: string; avatar: string; updatedAt: string }) => {
      optionsRef.current.onGroupSettingsUpdated?.(data)
    })

    connection.on('UserOnline', (userId: number) => {
      optionsRef.current.onUserOnline?.(userId)
    })

    connection.on('UserOffline', (userId: number) => {
      optionsRef.current.onUserOffline?.(userId)
    })

    connection.on('OnlineUsersList', (userIds: number[]) => {
      optionsRef.current.onOnlineUsersList?.(userIds)
    })

    connection.on('MessageReacted', (messageId: number, reactions: Reaction[]) => {
      queryClient.setQueriesData({ queryKey: ['messages'] }, (oldData: any) => {
        if (!oldData || !oldData.pages) return oldData
        return {
          ...oldData,
          pages: oldData.pages.map((page: any) => ({
            ...page,
            data: page.data.map((msg: any) => msg.id === messageId ? { ...msg, reactions } : msg)
          }))
        }
      })
    })

    connection.on('MemberAdded', () => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
    })

    connection.on('UserTyping', (conversationId: number, userId: number, userName: string) => {
      optionsRef.current.onUserTyping?.(conversationId, userId, userName)
    })

    connection.on('MessagesReadUpdate', (conversationId: number, messageIds: number[], userId: number) => {
      optionsRef.current.onMessagesReadUpdate?.(conversationId, messageIds, userId)
      queryClient.invalidateQueries({ queryKey: ['messages', conversationId] })
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
    })

    startConnection().then(() => {
      const conn = getConnection()
      if (conn.state === 'Connected') {
        conn.invoke('GetOnlineUsers')
          .then((userIds: number[]) => {
            optionsRef.current.onOnlineUsersList?.(userIds)
          })
          .catch(e => console.error('Failed to get online users', e))
      }
    })

    return () => {
      connection.off('ReceiveMessage')
      connection.off('ConversationUpdated')
      connection.off('UserOnline')
      connection.off('UserOffline')
      connection.off('OnlineUsersList')
      connection.off('MessageReacted')
      connection.off('MemberAdded')
      stopConnection()
    }
  }, [queryClient])

  const sendMessage = useCallback(async (receiverId: number | undefined, conversationId: number | undefined, content: string) => {
    const connection = getConnection()
    try {
      await connection.invoke('SendMessage', receiverId ?? null, conversationId ?? null, content)
    } catch (err) {
      console.error('Failed to send message via SignalR:', err)
      throw err
    }
  }, [])

  const joinConversation = useCallback(async (conversationId: number) => {
    const connection = getConnection()
    try {
      await connection.invoke('JoinConversation', conversationId)
    } catch (err) {
      console.error('Failed to join conversation:', err)
    }
  }, [])

  const reactToMessage = useCallback(async (messageId: number, emoji: string) => {
    const connection = getConnection()
    try {
      await connection.invoke('ReactToMessage', messageId, emoji)
    } catch (err) {
      console.error('Failed to react to message:', err)
    }
  }, [])

  const sendTyping = useCallback(async (conversationId: number) => {
    const connection = getConnection()
    try {
      await connection.invoke('SendTyping', conversationId)
    } catch (err) {
      console.error('Failed to send typing:', err)
    }
  }, [])

  const markAllAsRead = useCallback(async (conversationId: number) => {
    const connection = getConnection()
    try {
      await connection.invoke('MarkAllAsRead', conversationId)
    } catch (err) {
      console.error('Failed to mark as read:', err)
    }
  }, [])

  return { sendMessage, joinConversation, reactToMessage, sendTyping, markAllAsRead }
}
