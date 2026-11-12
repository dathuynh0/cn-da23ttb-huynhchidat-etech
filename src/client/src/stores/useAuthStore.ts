import { create } from 'zustand'
import type { AuthState } from '@/types/store'
import { toast } from 'sonner'
import { authService } from '@/services/authService'
import type { User } from '@/types/user'

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    accessToken: null,
    loading: false,

    clearState: () => {
        set({ user: null, accessToken: null, loading: false })
    },

    setUser: (newUser: User) => {
        set({ user: newUser })
    },

    register: async (
        username,
        email,
        password,
        fullName
    ) => {
        try {
            set({ loading: true })

            await authService.register(username, email, password, fullName)
            toast.success('Đăng ký thành công 🎉')
            return true
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message || 'Đăng ký thất bại')
            return false
        } finally {
            set({ loading: false })
        }
    },

    login: async (
        username,
        password
    ) => {
        try {
            set({ loading: true })

            const { message, accessToken } = await authService.login(username, password)
            set({ accessToken })
            toast.success(message || 'Đăng nhập hệ thống thành công')
            localStorage.setItem('isLogin', 'true')

            const fetchMe = useAuthStore.getState().fetchMe
            await fetchMe()
            return true
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message || 'Đăng nhập thất bại')
            return false
        } finally {
            set({ loading: false })
        }
    },

    logout: async () => {
        try {
            set({ loading: true })

            await authService.logout()
            const { clearState } = useAuthStore.getState()
            clearState()

            localStorage.setItem('isLogin', 'false')
            toast.success('Đăng xuất thành công')
        } catch (error) {
            console.error(error)
            toast.error('Đăng xuất thất bại')
        } finally {
            set({ loading: false })
        }
    },

    fetchMe: async () => {
        try {
            set({ loading: true })

            const { user } = await authService.fetchMe()
            set({ user })
        } catch (error) {
            console.error(error)
        } finally {
            set({ loading: false })
        }
    },

    refresh: async () => {
        try {
            const { accessToken } = await authService.refresh()
            set({ accessToken })

            const fetchMe = useAuthStore.getState().fetchMe
            await fetchMe()
        } catch (error) {
            console.error(error)
            const clearState = useAuthStore.getState().clearState
            clearState()
        } finally {
            set({ loading: false })
        }
    }
})) 