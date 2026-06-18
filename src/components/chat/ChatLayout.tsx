import { useState, useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Sidebar } from '#/components/chat/Sidebar'
import { MessageArea } from '#/components/chat/MessageArea'
import { RightPanel, type RightPanelMode } from '#/components/chat/RightPanel'
import { useSignalR } from '#/hooks/useSignalR'
import { useQuery } from '@tanstack/react-query'
import { getMe } from '#/services/userApi'
import type { Conversation, User } from '#/types'

export function ChatLayout() {
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [onlineUsers, setOnlineUsers] = useState<Set<number>>(new Set())
  const [typingUsers, setTypingUsers] = useState<Map<number, string>>(new Map())
  const [rightPanelMode, setRightPanelMode] = useState<RightPanelMode>('none')
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const queryClient = useQueryClient()

  const { data: me, refetch: refetchMe } = useQuery({
    queryKey: ['me'],
    queryFn: getMe
  })

  const { sendMessage, joinConversation, reactToMessage, sendTyping, markAllAsRead } = useSignalR({
    onMessageReceived: (message) => {
      // If viewing this conversation, messages query will auto-refetch
      if (message.conversationId === selectedConversation?.id) {
        queryClient.invalidateQueries({ queryKey: ['messages', message.conversationId] })
      }
    },
    onConversationUpdated: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
    },
    onGroupSettingsUpdated: (data) => {
      setSelectedConversation(prev => {
        if (prev?.id === data.conversationId) {
          return { ...prev, name: data.name, avatar: data.avatar }
        }
        return prev
      })
    },
    onUserOnline: (userId) => {
      setOnlineUsers(prev => new Set([...prev, userId]))
    },
    onUserOffline: (userId) => {
      setOnlineUsers(prev => {
        const next = new Set(prev)
        next.delete(userId)
        return next
      })
    },
    onOnlineUsersList: (userIds) => {
      setOnlineUsers(new Set(userIds))
    },
    onUserTyping: (conversationId, userId, userName) => {
      if (selectedConversation?.id === conversationId) {
        setTypingUsers(prev => {
          const next = new Map(prev)
          next.set(userId, userName)
          return next
        })
        
        // Auto-remove typing indicator after 3 seconds
        setTimeout(() => {
          setTypingUsers(prev => {
            const next = new Map(prev)
            next.delete(userId)
            return next
          })
        }, 3000)
      }
    }
  })

  const handleSelectConversation = useCallback((conv: Conversation) => {
    setSelectedConversation(conv)
    setSelectedUser(null)
    setRightPanelMode('none')
    joinConversation(conv.id)
  }, [joinConversation])

  const handleStartNewConversation = useCallback((user: User) => {
    setSelectedUser(user)
    setSelectedConversation(null)
    setRightPanelMode('none')
  }, [])

  const handleSendMessage = useCallback(async (content: string) => {
    try {
      await sendMessage(
        selectedUser?.id,
        selectedConversation?.id,
        content
      )
      // Refetch conversations and messages
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
      if (selectedConversation) {
        queryClient.invalidateQueries({ queryKey: ['messages', selectedConversation.id] })
      }
    } catch (err) {
      console.error('Send failed:', err)
    }
  }, [selectedUser, selectedConversation, sendMessage, queryClient])

  return (
    <div className="chat-layout">
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        selectedId={selectedConversation?.id ?? null}
        onSelectConversation={handleSelectConversation}
        onStartNewConversation={handleStartNewConversation}
        onlineUsers={onlineUsers}
        onOpenProfile={() => setRightPanelMode(prev => prev === 'user' ? 'none' : 'user')}
      />
      <MessageArea
        isSidebarOpen={isSidebarOpen}
        onOpenSidebar={() => setIsSidebarOpen(true)}
        selectedConversation={selectedConversation}
        selectedUser={selectedUser}
        onSendMessage={handleSendMessage}
        onlineUsers={onlineUsers}
        onReactToMessage={reactToMessage}
        onOpenGroupSettings={() => setRightPanelMode(prev => prev === 'group' ? 'none' : 'group')}
        typingUsers={typingUsers}
        onTyping={() => {
          if (selectedConversation) sendTyping(selectedConversation.id)
        }}
        markAllAsRead={markAllAsRead}
      />
      
      <RightPanel
        mode={rightPanelMode}
        me={me}
        conversation={selectedConversation}
        onClose={() => setRightPanelMode('none')}
        onUserUpdated={() => refetchMe()}
        onGroupUpdated={(id, name, avatar) => {
          queryClient.invalidateQueries({ queryKey: ['conversations'] })
          setSelectedConversation(prev => prev?.id === id ? { ...prev, name, avatar } : prev)
        }}
        onGroupLeft={(id) => {
          queryClient.invalidateQueries({ queryKey: ['conversations'] })
          if (selectedConversation?.id === id) {
            setSelectedConversation(null)
            setRightPanelMode('none')
          }
        }}
      />
    </div>
  )
}
