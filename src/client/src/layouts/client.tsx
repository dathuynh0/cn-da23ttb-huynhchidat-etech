import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/useAuthStore'
import React from 'react'

const ClientLayout = () => {
  document.title = 'E-Tech'
  const logout = useAuthStore.getState().logout
  const user = useAuthStore.getState().user

  return (
    <div>
        ClientLayout
        <h2>{user?.fullName}</h2>
        <Button
          onClick={() => {
            logout()
          }}
        >
          Đăng xuất
        </Button>
    </div>
  )
}

export default ClientLayout
