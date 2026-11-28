import { userService } from "@/services/userService";
import type { UserState } from "@/types/store";
import { toast } from "sonner";
import { create } from "zustand";
import { useAuthStore } from "./useAuthStore";
import { orderService } from "@/services/orderService";

export const useUserStore = create<UserState>((set, get) => ({
    users: [],
    orders: [],
    total: 1,
    userLoading: false,

    updateProfile: async (
        fullName,
        phone,
        address
    ) => {
        try {
            set({ userLoading: true })

            const { message, user } = await userService.updateProfile(fullName, phone, address)
            const setUser = useAuthStore.getState().setUser
            setUser(user)

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        } finally {
            set({ userLoading: false })
        }
    },

    changePassword: async (
        currentPassword,
        newPassword
    ) => {
        try {
            set({ userLoading: true })
            const { message } = await userService.changePassword(currentPassword, newPassword)

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        } finally {
            set({ userLoading: false })
        }
    },

    getOrderByUser: async (status) => {
        try {
            set({ userLoading: true })
            const { orders } = await userService.getOrderByUser(status)

            set({ orders })
        } catch (error) {
            console.error(error)
        } finally {
            set({ userLoading: false })
        }
    },

    cancelOrder: async (orderId) => {
        try {
            set({ userLoading: true })

            const { message } = await orderService.cancelOrder(orderId)
            set((state) => ({
                orders: state.orders.map(o => o._id === orderId ? {
                    ...o,
                    status: 'canceled'
                } : o)
            }))

            toast.success(message)
        } catch (error: any) {
            console.error(error);
            toast.error(error.response.data.message)
        } finally {
            set({ userLoading: false })
        }
    }, 
    // admin
    getAllUser: async (page, name) => {
        try {
            const { users, total } = await userService.getAllUser(page, name)

            set({ users, total })
        } catch (error) {
            console.error(error)
        }
    },

    blockUser: async (userId) => {
        try {
            set({ userLoading: true })
            const { message, user } = await userService.blockUser(userId)
            set((s) => ({
                users: s.users.map(u => u._id === userId ? user : u)
            }))

            toast.success(message)
        } catch (error: any) {
            console.error(error);
            toast.error(error.response.data.message)
        } finally {
            set({ userLoading: false })
        }
    },
}))