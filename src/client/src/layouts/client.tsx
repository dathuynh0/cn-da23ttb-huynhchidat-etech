import { ChatBot } from '@/components/client/ChatBot'
import Footer from '@/components/client/Footer'
import Navbar from '@/components/client/Navbar'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/useAuthStore'
import { useFavoriteStore } from '@/stores/useFavoriteStore'
import { cn } from 'cn'
import { BotIcon, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'

const ClientLayout = () => {
  const openChatBot = JSON.parse(localStorage.getItem('openChat'))
  const [openChat, setOpenChat] = useState<boolean>(openChatBot || false)
  const fetchFavorites = useFavoriteStore(s => s.fetchFavorites);
  const user = useAuthStore(s => s.user);

  useEffect(() => {
      if (user) fetchFavorites();
  }, [user, fetchFavorites]);

  const toggleChat = () => {
    setOpenChat((pre) => {
        localStorage.setItem('openChat', !pre)
        return !pre
    })
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 relative bg-slate-50 pb-8">
        <Outlet />
      </main>

      <Footer />

      <div className="fixed bottom-6 right-6 z-50">
        <Button
          size="icon"
          onClick={toggleChat}
          variant={'ghost'}
          className={cn(
            'bg-blue-700 z-50 size-14 rounded-full shadow-lg',
            'transition-all duration-300 hover:shadow-xl active:scale-95'
          )}
        >
          {!openChat && (
            <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-primary/40" />
          )}

          {/* Đổi icon có hiệu ứng xoay */}
          <BotIcon
            className={cn(
              'text-white absolute size-6 transition-all duration-300',
              openChat ? 'rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'
            )}
          />
          <X
            className={cn(
              'text-white absolute size-6 transition-all duration-300',
              openChat ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-0 opacity-0'
            )}
          />
        </Button>
        { openChat && <ChatBot /> }
      </div>
    </div>
  )
}

export default ClientLayout
