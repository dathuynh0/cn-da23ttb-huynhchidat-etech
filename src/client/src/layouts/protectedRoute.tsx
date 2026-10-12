import { useAuthStore } from "@/stores/useAuthStore"
import { useEffect, useState } from "react"
import { Outlet, useNavigate } from "react-router-dom"


const ProtectedRoute = () => {
    const { user, accessToken, fetchMe, refresh, loading } = useAuthStore()
    const isLogin = localStorage.getItem('isLogin')
    const [starting, setStarting] = useState(true)
    const navigate = useNavigate()

    const init = async () => {
        if (!accessToken && isLogin === 'true') {
            await refresh()
        }

        if (accessToken && !user && isLogin === 'true') {
            await fetchMe()
        }

        setStarting(false)
    }

    useEffect(() => {
        init()
    }, [])

    if (loading || starting) {
        return <h1>Loading</h1>
    }

    // if (user && user.role === 'admin') {
    //     navigate('/admin')
    // }

    return <Outlet />
}

export default ProtectedRoute