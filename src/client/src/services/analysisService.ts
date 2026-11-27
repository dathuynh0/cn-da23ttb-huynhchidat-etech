import api from "@/lib/axios"

export const analysisService = {
    getAnalysis: async () => {
        const response = await api.get('/admin/analysis', { withCredentials: true })

        return response.data
    },

    getOrderStatus: async () => {
        const response = await api.get('/admin/analysis/order-status', { withCredentials: true })

        return response.data
    },

    getTopProducts: async () => {
        const response = await api.get('/admin/analysis/top-product', { withCredentials: true })

        return response.data
    },

    getLowStock: async () => {
        const response = await api.get('/admin/analysis/low-stock', { withCredentials: true })

        return response.data
    },

    getOrderPending: async () => {
        const response = await api.get('/admin/analysis/pending', { withCredentials: true })

        return response.data
    },

    getRevenueLast6Month: async () => {
        const response = await api.get('/admin/analysis/revenue')

        return response.data
    }
}