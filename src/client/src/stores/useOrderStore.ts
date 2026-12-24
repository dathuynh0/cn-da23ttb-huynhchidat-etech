import { orderService } from "@/services/orderService"
import type { OrderState } from "@/types/store"
import { toast } from "sonner"
import { create } from "zustand"

export const useOrderStore = create<OrderState>((set, get) => ({
    orders: [],
    total: 1,
    orderLoading: false,

    getOrderByAdmin: async (page, search, status) => {
        try {
            const { orders, total } = await orderService.getOrderByAdmin(page, search, status)

            set({ orders, total })
        } catch (error) {
            console.error(error)
        }
    },

    updateOrderStatus: async (orderId, status) => {
        try {
            set({ orderLoading: true })
            
            const { message, order } = await orderService.updateOrderStatus(orderId, status)
            set((state) => ({
                orders: state.orders.map(o => o._id === order._id ? order : o)
            }))

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        } finally {
            set({ orderLoading: false })
        }
    },

    updatePaymentStatus: async (orderId, paymentStatus) => {
        try {
            const { message } = await orderService.updatePaymentStatus(orderId, paymentStatus)
            set((state) => ({
                orders: state.orders.map(o => o._id === orderId ? { ...o, paymentStatus } : o)
            }))
            
            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        }
    },

    deleteOrder: async (orderId) => {
        try {
            set({ orderLoading: true })
            
            const { message, order } = await orderService.deleteOrder(orderId)
            set((state) => ({
                orders: state.orders.map(o => o._id === order._id ? order : o)
            }))

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        } finally {
            set({ orderLoading: false })
        }
    },

    // user
    createOrder: async (
        userId,
        address,
        items,
        voucherId,
        paymentMethod
    ) => {
        try {
            if (paymentMethod === 'cod') {
                const { message } = await orderService.createOrder(userId, address, items, voucherId, paymentMethod)

                toast.success(message)
                return true
            } else if (paymentMethod === 'vnpay') {
                const { paymentUrl } = await orderService.createOrder(userId,address, items, voucherId, paymentMethod)
                window.location.href= paymentUrl
            } else if (paymentMethod === 'qrcode') {
                const { orderId, orderCode, amount, qrUrl } = await orderService.createOrder(userId,address, items, voucherId, paymentMethod)
                return { orderId, orderCode, amount, qrUrl }
            }
        } catch (error: any) {
            console.error(error);
            toast.error(error.response.data.message)
        }
    }
}))