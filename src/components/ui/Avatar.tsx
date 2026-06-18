import type { FC } from 'react'

const gradients = [
  'linear-gradient(135deg, #FF7E67, #FFB28B)', // Sunset Peach
  'linear-gradient(135deg, #FF42A1, #00D2FF)', // Cyber Neon
  'linear-gradient(135deg, #9C89B8, #F0A6CA)', // Dreamy Violet
  'linear-gradient(135deg, #4A0E4E, #812253)', // Dark Twilight
  'linear-gradient(135deg, #05668D, #028090)', // Deep Teal
  'linear-gradient(135deg, #F9C80E, #FF4365)', // Retro Arcade
]

function getGradient(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return gradients[Math.abs(hash) % gradients.length]
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map(w => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

interface AvatarProps {
  name: string
  avatar?: string
  size?: 'xs' | 'sm' | 'md' | 'lg'
  online?: boolean
  className?: string
}

const sizeMap = {
  xs: { container: 24, font: 10 },
  sm: { container: 32, font: 12 },
  md: { container: 40, font: 14 },
  lg: { container: 48, font: 16 },
}

export const Avatar: FC<AvatarProps> = ({ name, avatar, size = 'md', online, className = '' }) => {
  const s = sizeMap[size]
  const isImage = avatar?.startsWith('http')
  const hasAvatar = !!avatar

  return (
    <div className={`avatar-wrapper ${className}`} style={{ position: 'relative', display: 'inline-flex' }}>
      <div
        style={{
          width: s.container,
          height: s.container,
          borderRadius: '50%',
          backgroundImage: isImage ? `url(${avatar})` : getGradient(name),
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: hasAvatar && !isImage ? s.font * 1.5 : s.font,
          fontWeight: 600,
          color: isImage ? 'transparent' : '#fff',
          letterSpacing: '0.0313rem',
          flexShrink: 0,
          overflow: 'hidden'
        }}
      >
        {!isImage && (hasAvatar ? avatar : getInitials(name))}
      </div>
      {online !== undefined && (
        <span
          className={online ? 'online-pulse' : ''}
          style={{
            position: 'absolute',
            bottom: 0,
            right: 0,
            width: size === 'sm' ? 8 : 10,
            height: size === 'sm' ? 8 : 10,
            borderRadius: '50%',
            background: online ? '#5C8C56' : '#8A8580', // Zen Green or Stone Gray
            border: '0.125rem solid var(--bg-primary)',
          }}
        />
      )}
    </div>
  )
}
