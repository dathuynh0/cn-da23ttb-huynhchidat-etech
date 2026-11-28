import { Spinner } from "@/components/ui/spinner"
import { useAuthStore } from "@/stores/useAuthStore"
import type { User } from "@/types/user"
import { useEffect, useState } from "react"
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom"


const ProtectedRoute = () => {
    const user = useAuthStore(s => s.user)
    const accessToken = useAuthStore(s => s.accessToken)
    const { fetchMe, refresh, loading } = useAuthStore()
    const isLogin = JSON.parse(localStorage.getItem('isLogin')) || false
    const [starting, setStarting] = useState(true)

    const { pathname } = useLocation()

    const init = async () => {
        if (isLogin) {
            if (!accessToken) {
                await refresh()
            }
            if (accessToken && !user) {
                await fetchMe()
            }
        }

        setStarting(false)
    }

    useEffect(() => {
        init()
    }, [])

    if (loading || starting) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Spinner/>
            </div>
        )
    }

    if (pathname.startsWith('/admin') && user?.role !== 'admin') {
        return <Navigate to='/404' replace />
    }

    return <Outlet />
}

export default ProtectedRoute