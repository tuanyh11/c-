import type { FC } from 'react'
import { Avatar } from '#/components/ui/Avatar'
import type { Message } from '#/types'

interface MessageBubbleProps {
  message: Message
  onReact: (messageId: number, emoji: string) => Promise<void>
}

const EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🙏']

export const MessageBubble: FC<MessageBubbleProps> = ({ message, onReact }) => {
  const time = new Date(message.createdAt).toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  })

  // Group reactions by emoji
  const reactionsGrouped = (message.reactions || []).reduce((acc, curr) => {
    acc[curr.emoji] = (acc[curr.emoji] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  return (
    <div className={`message-row ${message.isMe ? 'me' : 'other'}`}>
      {!message.isMe && (
        <Avatar name={message.senderName ?? 'U'} size="sm" />
      )}
      <div className={`message-bubble-wrapper ${message.isMe ? 'me' : 'other'}`}>
        <div className={`message-bubble ${message.isMe ? 'me' : 'other'}`}>
          {!message.isMe && (
            <span className="message-sender">{message.senderName}</span>
          )}
          <p className="message-content">{message.content}</p>
          <div className="message-meta">
            <span className="message-time">{time}</span>
            {message.isMe && message.reads && message.reads.length > 0 && (
              <span className="message-read-status">✓ Read</span>
            )}
          </div>
          
          <div className="reaction-picker">
            {EMOJIS.map(e => (
              <button key={e} className="reaction-picker-btn" onClick={() => onReact(message.id, e)}>
                {e}
              </button>
            ))}
          </div>
        </div>

        {Object.keys(reactionsGrouped).length > 0 && (
          <div className="reactions-list">
            {Object.entries(reactionsGrouped).map(([emoji, count]) => (
              <div key={emoji} className="reaction-pill">
                <span className="reaction-emoji">{emoji}</span>
                <span className="reaction-count">{count}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
