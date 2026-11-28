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
    },

    // admin
    getAllUser: async (page: number, name: string) => {
        const response = await api.get('/admin/users', {
            params: {
                page,
                name
            }
        })

        return response.data
    },

    blockUser: async (userId: string) => {
        const response = await api.patch('/admin/users/block', {
            userId
        })

        return response.data
    }
} 