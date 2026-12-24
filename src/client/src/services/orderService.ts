import api from "@/lib/axios"
import type { OrderItems, ShippingAddress } from "@/types/other"

export const orderService = {
    getOrderByAdmin: async (page: number, search: string, status: string) => {
        const response = await api.get(`/admin/orders`, {
            params: {
                page,
                search,
                status
            }
        })

        return response.data
    },

    updateOrderStatus: async (orderId: string, status: string) => {
        const response = await api.patch('/admin/orders/status', {
            orderId, 
            status
        }, { withCredentials: true })

        return response.data
    },

    updatePaymentStatus: async (orderId: string, paymentStatus: string) => {
        const response = await api.patch('/admin/orders/payment-status', {
            orderId,
            paymentStatus
        })

        return response.data
    },

    deleteOrder: async (orderId: string) => {
        const response = await api.delete(`/admin/orders/${orderId}`, { withCredentials: true })

        return response.data
    },


    // user
    createOrder: async (
        userId: string,
        address: ShippingAddress,
        items: OrderItems[],
        voucherId: string,
        paymentMethod: string
    ) => {
        const response = await api.post('/orders', {
            userId,
            address,
            items,
            voucherId,
            paymentMethod
        }, { withCredentials: true })

        return response.data
    },

    cancelOrder: async (orderId: string) => {
        const response = await api.patch('/orders/cancel', {
            orderId
        })

        return response.data
    },

    getOrderStatus: async (orderId: string) => {
        const response = await api.get(`/orders/${orderId}/status`)

        return response.data
    }
}