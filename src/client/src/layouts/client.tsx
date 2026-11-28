import { ChatBot } from '@/components/client/ChatBot'
import Footer from '@/components/client/Footer'
import Navbar from '@/components/client/Navbar'
import { Button } from '@/components/ui/button'
import { Houses } from 'lucide-react'
import { useState } from 'react'
import { Outlet } from 'react-router-dom'

const ClientLayout = () => {
  const openChatBot = JSON.parse(localStorage.getItem('openChat'))
  const [openChat, setOpenChat] = useState<boolean>(openChatBot || false)

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1 relative bg-slate-50 pb-8">
        <Outlet />
      </main>

      <Footer />

      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={() => {
            setOpenChat((pre) => {
              localStorage.setItem('openChat', !pre)
              return !pre
            })
          }}
        >
          <Houses/>
        </Button>
        { openChat && <ChatBot /> }
      </div>
    </div>
  )
}

export default ClientLayout
