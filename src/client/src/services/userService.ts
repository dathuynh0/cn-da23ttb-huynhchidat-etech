import api from "@/lib/axios";
import type { Address } from "@/types/other";

export const userService = {
    updateProfile: async (
        fullName: string,
        phone: string,
        address: Address
    ) => {
        const response = await api.put('/users/profile', {
            fullName,
            phone,
            address
        }, { withCredentials: true })

        return response.data
    },

    changePassword: async (currentPassword: string, newPassword: string) => {
        const response = await api.patch('/users/change-password', {
            currentPassword,
            newPassword
        }, { withCredentials: true })

        return response.data
    },

    getOrderByUser: async (status: string) => {
        const response = await api.get(`/users/orders?status=${status}`, { withCredentials: true })

        return response.data
    }
} 