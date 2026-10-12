import React from 'react'
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/admin/AppSidebar"
import { Outlet } from 'react-router-dom'
import Header from '@/components/admin/Header'
import { useAuthStore } from '@/stores/useAuthStore'

document.title = 'Quản trị'

const AdminLayout = () => {
  const user = useAuthStore().user
  
  return (
    <SidebarProvider>
      <AppSidebar />
      <main className='w-full'>
        <header className='flex items-center justify-between p-4 border-b-2 bg-white'>
          <SidebarTrigger />
          <Header user={user} />
        </header>
        <Outlet />
      </main>
    </SidebarProvider>
  )
}

export default AdminLayout
