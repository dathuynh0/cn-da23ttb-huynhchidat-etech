import { userService } from "@/services/userService";
import type { UserState } from "@/types/store";
import { toast } from "sonner";
import { create } from "zustand";
import { useAuthStore } from "./useAuthStore";

export const useUserStore = create<UserState>((set, get) => ({
    orders: [],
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
    }
}))