import { useState } from 'react'
import { IoSearch, IoLogOutOutline, IoAdd, IoClose, IoPeople, IoChatbubblesOutline, IoSunnyOutline, IoMoonOutline } from 'react-icons/io5'
import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { Avatar } from '#/components/ui/Avatar'
import { useDebounce } from '#/hooks/useDebounce'
import { getConversations, createGroup } from '#/services/chatApi'
import { searchUsers, getMe } from '#/services/userApi'
import { logoutApi } from '#/services/authApi'
import { useNavigate } from '@tanstack/react-router'
import { useTheme } from '#/hooks/useTheme'
import type { Conversation, User } from '#/types'

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
  selectedId: number | null
  onSelectConversation: (conv: Conversation) => void
  onStartNewConversation: (user: User) => void
  onlineUsers: Set<number>
  onOpenProfile: () => void
}

export function Sidebar({ isOpen, onClose, selectedId, onSelectConversation, onStartNewConversation, onlineUsers, onOpenProfile }: SidebarProps) {
  const [search, setSearch] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [showGroupCreate, setShowGroupCreate] = useState(false)
  const [groupName, setGroupName] = useState('')
  const [selectedUsers, setSelectedUsers] = useState<User[]>([])
  const debouncedSearch = useDebounce(search, 400)
  const navigate = useNavigate()

  const { theme, toggleTheme } = useTheme()

  const { data: me } = useQuery({
    queryKey: ['me'],
    queryFn: getMe
  })

  const {
    data: conversationsData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage
  } = useInfiniteQuery({
    queryKey: ['conversations'],
    queryFn: ({ pageParam }) => getConversations(pageParam as string | undefined),
    getNextPageParam: (lastPage: any) => lastPage?.hasMore ? lastPage.nextCursor : undefined,
    initialPageParam: undefined,
    refetchInterval: 30000,
  })

  const { data: searchResults } = useQuery({
    queryKey: ['userSearch', debouncedSearch],
    queryFn: () => searchUsers(debouncedSearch),
    enabled: debouncedSearch.length > 0,
  })

  const conversations = conversationsData?.pages.flatMap(p => p.data || []) ?? []

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const bottom = Math.abs(e.currentTarget.scrollHeight - e.currentTarget.scrollTop - e.currentTarget.clientHeight) < 50
    if (bottom && hasNextPage && !isFetchingNextPage) {
      fetchNextPage()
    }
  }

  const handleLogout = async () => {
    try {
      await logoutApi()
      navigate({ to: '/login' })
    } catch (e) {
      console.error('Logout failed:', e)
    }
  }

  const handleCreateGroup = async () => {
    if (!groupName.trim() || selectedUsers.length === 0) return
    try {
      const conv = await createGroup(groupName, selectedUsers.map(u => u.id))
      setShowGroupCreate(false)
      setGroupName('')
      setSelectedUsers([])
      setSearch('')
      onSelectConversation(conv)
    } catch (e) {
      console.error('Failed to create group:', e)
    }
  }

  const toggleUserSelection = (user: User) => {
    if (selectedUsers.find(u => u.id === user.id)) {
      setSelectedUsers(selectedUsers.filter(u => u.id !== user.id))
    } else {
      setSelectedUsers([...selectedUsers, user])
    }
  }

  const getConversationName = (conv: Conversation): string => {
    if (conv.name) return conv.name
    const other = conv.users.find(u => !u.isMe)
    return other?.name ?? 'Conversation'
  }

  const isConvUserOnline = (conv: Conversation): boolean => {
    const other = conv.users.find(u => !u.isMe)
    return other ? onlineUsers.has(other.id) : false
  }

  return (
    <aside className={`sidebar ${isOpen ? '' : 'closed'}`}>
      {/* Header */}
      <div className="sidebar-header">
        <h1 className="sidebar-title">
          <IoChatbubblesOutline className="sidebar-title-icon" />
          Messages
        </h1>
        <div className="sidebar-actions">
          <button
            className="icon-btn"
            onClick={() => {
              setShowGroupCreate(!showGroupCreate)
              if (!showGroupCreate) setShowSearch(false)
            }}
            title="Create group"
          >
            {showGroupCreate ? <IoClose size={18} /> : <IoPeople size={18} />}
          </button>
          <button
            className="icon-btn"
            onClick={() => {
              setShowSearch(!showSearch)
              if (!showSearch) setShowGroupCreate(false)
            }}
            title="Find users"
          >
            {showSearch ? <IoClose size={18} /> : <IoAdd size={18} />}
          </button>
          <button className="icon-btn close-sidebar-btn" onClick={onClose} title="Close sidebar">
            <IoClose size={20} />
          </button>
        </div>
      </div>

      {/* User Search */}
      {(showSearch || showGroupCreate) && (
        <div className="search-panel">
          {showGroupCreate && (
            <div className="group-create-header">
              <input
                type="text"
                placeholder="Group name..."
                value={groupName}
                onChange={e => setGroupName(e.target.value)}
                className="search-input mb-2"
              />
              {selectedUsers.length > 0 && (
                <div className="selected-users">
                  {selectedUsers.map(u => (
                    <span key={u.id} className="selected-user-tag" onClick={() => toggleUserSelection(u)}>
                      {u.name} <IoClose size={12} />
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
          <div className="search-input-wrapper">
            <IoSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="search-input"
              autoFocus
            />
          </div>
          {searchResults && searchResults.length > 0 && (
            <div className="search-results">
              {searchResults.map(user => {
                const isSelected = selectedUsers.some(u => u.id === user.id)
                return (
                  <button
                    key={user.id}
                    className={`search-result-item ${isSelected ? 'selected' : ''}`}
                    onClick={() => {
                      if (showGroupCreate) {
                        toggleUserSelection(user)
                      } else {
                        onStartNewConversation(user)
                        setShowSearch(false)
                        setSearch('')
                      }
                    }}
                  >
                    <Avatar name={user.name} size="sm" online={onlineUsers.has(user.id)} />
                    <div className="search-result-info">
                      <span className="search-result-name">{user.name}</span>
                      <span className="search-result-email">{user.email}</span>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
          {showGroupCreate && selectedUsers.length > 0 && (
            <button className="submit-btn mt-2" onClick={handleCreateGroup}>
              Create group
            </button>
          )}
        </div>
      )}

      {/* Conversation List */}
      <div className="conversation-list" onScroll={handleScroll}>
        {conversations.length === 0 ? (
          <div className="empty-conversations">
            <p>No conversations yet</p>
            <p className="text-muted">Start by searching for a user</p>
          </div>
        ) : (
          conversations.map(conv => {
            const name = getConversationName(conv)
            const isActive = selectedId === conv.id
            const isOnline = isConvUserOnline(conv)
            const hasUnread = (conv.unreadCount ?? 0) > 0
            return (
              <button
                key={conv.id}
                className={`conversation-item ${isActive ? 'active' : ''} ${hasUnread ? 'unread' : ''}`}
                onClick={() => onSelectConversation(conv)}
              >
                <div className="avatar-wrapper">
                  <Avatar name={name} avatar={conv.avatar} size="md" online={isOnline} />
                  {hasUnread && <div className="unread-dot" />}
                </div>
                <div className="conversation-info">
                  <span className="conversation-name">{name}</span>
                  {conv.lastMessage && (
                    <span className="conversation-preview">{conv.lastMessage}</span>
                  )}
                </div>
              </button>
            )
          })
        )}
      </div>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="sidebar-footer-left">
          {me && (
            <button className="profile-btn" onClick={onOpenProfile} title="Profile settings">
              <Avatar name={me.name} avatar={me.avatar} size="xs" />
              <span className="profile-name">{me.name}</span>
            </button>
          )}
        </div>
        <div className="sidebar-footer-actions">
          <button className="icon-btn" onClick={toggleTheme} title="Toggle theme">
            {theme === 'dark' ? <IoSunnyOutline /> : <IoMoonOutline />}
          </button>
          <button className="icon-btn text-red-400 hover:text-red-500 hover:bg-red-500/10" onClick={handleLogout} title="Logout">
            <IoLogOutOutline size={18} />
          </button>
        </div>
      </div>
    </aside>
  )
}
