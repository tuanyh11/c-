import { createFileRoute } from '@tanstack/react-router'
import { ChatLayout } from '#/components/chat/ChatLayout'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  return <ChatLayout />
}
