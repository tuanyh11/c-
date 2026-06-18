import { useState, useEffect } from 'react'
import { IoClose, IoSaveOutline, IoPersonOutline, IoPeopleOutline, IoLogOutOutline } from 'react-icons/io5'
import { Avatar } from '#/components/ui/Avatar'
import { updateProfile } from '#/services/userApi'
import { updateGroupSettings, leaveGroup } from '#/services/chatApi'
import type { User, Conversation } from '#/types'

export type RightPanelMode = 'user' | 'group' | 'none'

interface RightPanelProps {
  mode: RightPanelMode
  me?: User
  conversation?: Conversation | null
  onClose: () => void
  onUserUpdated: () => void
  onGroupUpdated: (conversationId: number, name: string, avatar: string) => void
  onGroupLeft?: (conversationId: number) => void
}

export function RightPanel({ mode, me, conversation, onClose, onUserUpdated, onGroupUpdated, onGroupLeft }: RightPanelProps) {
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Sync state when props change
  useEffect(() => {
    if (mode === 'user' && me) {
      setName(me.name || '')
      setAvatar(me.avatar || '')
      setError('')
    } else if (mode === 'group' && conversation) {
      setName(conversation.name || '')
      setAvatar(conversation.avatar || '')
      setError('')
    }
  }, [mode, me, conversation])

  if (mode === 'none') return null

  // Ensure we have data
  if (mode === 'user' && !me) return null
  if (mode === 'group' && !conversation) return null

  const isGroup = mode === 'group'

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!name.trim()) {
      setError('Name cannot be empty')
      return
    }

    setLoading(true)
    setError('')
    
    try {
      if (mode === 'user') {
        await updateProfile(name.trim(), avatar.trim())
        onUserUpdated()
      } else if (mode === 'group' && conversation) {
        await updateGroupSettings(conversation.id, name.trim(), avatar.trim())
        onGroupUpdated(conversation.id, name.trim(), avatar.trim())
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleLeaveGroup = async () => {
    if (!conversation) return
    if (!window.confirm('Are you sure you want to leave this group?')) return

    setLoading(true)
    setError('')
    try {
      await leaveGroup(conversation.id)
      if (onGroupLeft) onGroupLeft(conversation.id)
      onClose()
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to leave group')
      setLoading(false)
    }
  }

  const title = isGroup ? 'Group Settings' : 'User Profile'

  return (
    <aside className="right-panel">
      <div className="right-panel-header">
        <h2 className="right-panel-title flex items-center gap-2">
          {isGroup ? <IoPeopleOutline /> : <IoPersonOutline />}
          {title}
        </h2>
        <button 
          onClick={onClose}
          className="icon-btn"
          title="Close"
        >
          <IoClose />
        </button>
      </div>

      <div className="right-panel-content">
        <div className="profile-avatar-container">
          <Avatar name={name || (isGroup ? 'Group' : 'User')} avatar={avatar} size="lg" className="shadow-md" />
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div className="form-group">
            <label className="form-label">
              {isGroup ? 'Group Name' : 'Display Name'}
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className="form-input"
              placeholder={`Enter ${isGroup ? 'group' : 'your'} name...`}
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              Avatar
            </label>
            <div className="grid grid-cols-6 gap-2 mt-2 mb-4">
              {['🐱', '🐶', '🦊', '🐻', '🐼', '🐨', '🐸', '🦄', '🌸', '🌻', '🌟', '🌙', '🌊', '🌈', '🔥', '👾', '👻', '👽'].map(emoji => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setAvatar(emoji)}
                  className={`text-2xl p-2 rounded-lg flex items-center justify-center transition-all ${
                    avatar === emoji 
                      ? 'bg-[var(--accent-gradient-soft)] border border-[var(--accent)] transform scale-110 shadow-sm' 
                      : 'bg-[var(--bg-secondary)] border border-transparent hover:bg-[var(--bg-hover)] hover:scale-105'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-[var(--text-muted)]">Or use a custom image URL:</span>
              <input
                type="text"
                value={avatar}
                onChange={e => setAvatar(e.target.value)}
                className="form-input py-2 text-sm"
                placeholder="Enter image URL..."
              />
            </div>
          </div>

            {isGroup && conversation?.users && (
              <div className="mt-6">
                <h3 className="form-label mb-2">Members ({conversation.users.length})</h3>
                <div className="space-y-2">
                  {conversation.users.map(u => (
                    <div key={u.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-[var(--bg-hover)] border border-transparent hover:border-[var(--border)] transition-all">
                      <Avatar name={u.name} avatar={u.avatar} size="sm" className="shadow-sm" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-[var(--text-primary)] truncate">{u.name}</div>
                        <div className="text-xs text-[var(--text-muted)] truncate">{u.email}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-[var(--border)] flex gap-3">
              {isGroup && (
                <button
                  type="button"
                  onClick={handleLeaveGroup}
                  disabled={loading}
                  className="flex items-center justify-center gap-2 px-4 h-[3rem] rounded-[var(--radius-md)] bg-red-500/10 text-red-500 font-medium transition-all hover:bg-red-500 hover:text-white hover:-translate-y-[0.125rem] border border-red-500/20 hover:border-red-500 hover:shadow-[0_4px_12px_rgba(239,68,68,0.3)]"
                >
                  <IoLogOutOutline size={20} />
                  <span className="text-[0.9375rem] whitespace-nowrap">Leave group</span>
                </button>
              )}

              <button
                type="submit"
                disabled={loading}
                className="submit-btn flex-1 !mt-0 !h-[3rem] !p-0 shadow-sm flex items-center justify-center"
              >
                <IoSaveOutline size={20} />
                <span className="text-[0.9375rem]">{loading ? 'Saving...' : 'Save changes'}</span>
              </button>
            </div>
          </form>
        </div>
      </aside>
    )
  }
