import { useEffect, useRef, useState } from 'react'
import { IoPersonAdd, IoClose, IoSearch, IoSettingsOutline, IoChatbubblesOutline, IoMenu } from 'react-icons/io5'
import { useQuery, useInfiniteQuery } from '@tanstack/react-query'
import { Avatar } from '#/components/ui/Avatar'
import { MessageBubble } from '#/components/chat/MessageBubble'
import { MessageInput } from '#/components/chat/MessageInput'
import { getConversationMessages, addMember } from '#/services/chatApi'
import { searchUsers } from '#/services/userApi'
import { useDebounce } from '#/hooks/useDebounce'
import type { Conversation, User } from '#/types'

interface MessageAreaProps {
  isSidebarOpen: boolean
  onOpenSidebar: () => void
  selectedConversation: Conversation | null
  selectedUser: User | null
  onSendMessage: (content: string) => void
  onlineUsers: Set<number>
  onReactToMessage: (messageId: number, emoji: string) => Promise<void>
  onOpenGroupSettings: () => void
  typingUsers?: Map<number, string>
  onTyping?: () => void
  markAllAsRead?: (conversationId: number) => void
}

export function MessageArea({ 
  isSidebarOpen, 
  onOpenSidebar, 
  selectedConversation, 
  selectedUser, 
  onSendMessage, 
  onlineUsers, 
  onReactToMessage, 
  onOpenGroupSettings,
  typingUsers,
  onTyping,
  markAllAsRead
}: MessageAreaProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const conversationId = selectedConversation?.id

  const {
    data: messagesData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage
  } = useInfiniteQuery({
    queryKey: ['messages', conversationId],
    queryFn: ({ pageParam }) => getConversationMessages(conversationId!, pageParam as string | undefined),
    getNextPageParam: (lastPage: any) => lastPage?.hasMore ? lastPage.nextCursor : undefined,
    initialPageParam: undefined,
    enabled: !!conversationId,
  })

  const [showAddMember, setShowAddMember] = useState(false)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 400)

  const { data: searchResults } = useQuery({
    queryKey: ['userSearch', debouncedSearch],
    queryFn: () => searchUsers(debouncedSearch),
    enabled: debouncedSearch.length > 0 && showAddMember,
  })

  const handleAddMember = async (userId: number) => {
    if (!conversationId) return
    try {
      await addMember(conversationId, userId)
      setShowAddMember(false)
      setSearch('')
    } catch (e) {
      console.error('Failed to add member:', e)
    }
  }

  const messages = messagesData?.pages.flatMap(p => p.data || []).reverse() ?? []

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (e.currentTarget.scrollTop < 50 && hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }

  const lastMessageId = messages.length > 0 ? messages[messages.length - 1].id : null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [lastMessageId, conversationId])

  useEffect(() => {
    if (conversationId && markAllAsRead) {
      markAllAsRead(conversationId)
    }
  }, [conversationId, markAllAsRead])

  // Empty state
  if (!selectedConversation && !selectedUser) {
    return (
      <div className="message-area-empty">
        <div className="empty-state">
          <IoChatbubblesOutline className="empty-icon" />
          <h2>Welcome!</h2>
          <p>Select a conversation or find a user to start</p>
        </div>
      </div>
    )
  }

  // Determine header info
  const chatName = selectedConversation
    ? (selectedConversation.name || selectedConversation.users.find(u => !u.isMe)?.name || 'Chat')
    : (selectedUser?.name || 'Chat')

  const otherUser = selectedConversation?.users.find(u => !u.isMe)
  const isOnline = otherUser ? onlineUsers.has(otherUser.id) : selectedUser ? onlineUsers.has(selectedUser.id) : false

  return (
    <div className="message-area">
      {/* Header */}
      <div className="message-header">
        <div className="message-header-main flex items-center gap-3">
          {!isSidebarOpen && (
            <button className="icon-btn" onClick={onOpenSidebar} title="Open chat list">
              <IoMenu size={24} />
            </button>
          )}
          <Avatar name={chatName} avatar={selectedConversation?.avatar} size="md" online={isOnline} />
          <div className="message-header-info">
            <h3 className="message-header-name">{chatName}</h3>
            {selectedConversation?.type === 'Group' ? (
              <span className="message-header-status group-members" style={{ fontSize: '0.8rem', opacity: 0.8 }}>
                {selectedConversation.users.map(u => u.name).join(', ')}
              </span>
            ) : (
              <span className={`message-header-status ${isOnline ? 'online' : ''}`}>
                {isOnline ? 'Online' : 'Offline'}
              </span>
            )}
          </div>
        </div>
        {selectedConversation?.type === 'Group' && (
          <div className="message-header-actions">
            <button
              className="icon-btn"
              onClick={onOpenGroupSettings}
              title="Group settings"
            >
              <IoSettingsOutline size={18} />
            </button>
            <button
              className="icon-btn"
              onClick={() => setShowAddMember(!showAddMember)}
              title="Add member"
            >
              {showAddMember ? <IoClose size={18} /> : <IoPersonAdd size={18} />}
            </button>
          </div>
        )}
      </div>

      {/* Add Member Panel */}
      {showAddMember && selectedConversation?.type === 'Group' && (
        <div className="add-member-panel">
          <div className="search-input-wrapper">
            <IoSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search for users to add..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="search-input"
              autoFocus
            />
          </div>
          {searchResults && searchResults.length > 0 && (
            <div className="search-results horizontal">
              {searchResults.map(user => {
                const isMember = selectedConversation.users.some(u => u.id === user.id)
                if (isMember) return null
                return (
                  <button
                    key={user.id}
                    className="search-result-item compact"
                    onClick={() => handleAddMember(user.id)}
                  >
                    <Avatar name={user.name} size="sm" online={onlineUsers.has(user.id)} />
                    <span className="search-result-name">{user.name}</span>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Messages */}
      <div className="messages-container" onScroll={handleScroll}>
        {messages.map(msg => (
          <MessageBubble key={msg.id} message={msg} onReact={onReactToMessage} />
        ))}
        {typingUsers && typingUsers.size > 0 && (
          <div className="typing-indicator">
            <span className="typing-text">💬 {Array.from(typingUsers.values()).join(', ')} is typing...</span>
            <div className="typing-dots">
              <span>.</span><span>.</span><span>.</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <MessageInput onSend={onSendMessage} onTyping={onTyping} />
    </div>
  )
}
