import { create } from "zustand"
import type { AnalysisState } from "@/types/store"
import { analysisService } from "@/services/analysisService"

export const useAnalysisStore = create<AnalysisState>((set, get) => ({
    analysis: {
        '1_day': {count_orders: 0, count_products: 0, count_users: 0, revenue: 0},
        '7_day': {count_orders: 0, count_products: 0, count_users: 0, revenue: 0},
        '30_day': {count_orders: 0, count_products: 0, count_users: 0, revenue: 0},
        'all_time': {count_orders: 0, count_products: 0, count_users: 0, revenue: 0},
    },
    orderStatus: {
        pending: 0,
        confirmed: 0,
        processing: 0,
        delivered: 0,
        canceled: 0
    },
    topProducts: {
        '1_day': [],
        '7_day': [],
        '30_day': [],
        'all_time': []
    },
    revenueLast6Month: [],
    outOfStock: [],
    lowStock: [],
    pendingOrders: [],
    unsoldProducts: [],
    topCustomers: [],
    analysisLoading: false,

    getAnalysis: async () => {
        try {
            set({ analysisLoading: true })

            const { analysis } = await analysisService.getAnalysis()
            set({ analysis })
        } catch (error) {
            console.error(error)
        } finally {
            set({ analysisLoading: false })
        }
    },

    getOrderStatus: async () => {
        try {
            set({ analysisLoading: true })

            const { orderStatus } = await analysisService.getOrderStatus()
            set({ orderStatus })
        } catch (error) {
            console.error(error)
        } finally {
            set({ analysisLoading: false })
        }
    },

    getTopProducts: async () => {
        try {
            set({ analysisLoading: true })

            const { topProducts } = await analysisService.getTopProducts()
            set({ topProducts })
        } catch (error) {
            console.error(error)
        } finally {
            set({ analysisLoading: false })
        }
    },

    getLowStock: async () => {
        try {
            set({ analysisLoading: true })

            const { outOfStock, lowStock } = await analysisService.getLowStock()
            set({ outOfStock, lowStock })
        } catch (error) {
            console.error(error)
        } finally {
            set({ analysisLoading: false })
        }
    },

    getPendingOrder: async () => {
        try {
            set({ analysisLoading: true })

            const { pendingOrders } = await analysisService.getOrderPending()
            set({ pendingOrders })
        } catch (error) {
            console.error(error)
        } finally {
            set({ analysisLoading: false })
        }
    },
    
    getRevenueLast6Month: async () => {
        try {
            set({ analysisLoading: true })

            const { data } = await analysisService.getRevenueLast6Month()
            set({ revenueLast6Month: data })
        } catch (error) {
            console.error(error)
        } finally {
            set({ analysisLoading: false })
        }
    },

    getUnsoldProducts: async (page, days, categoryId) => {
        try {
            const { data, totalPages } = await analysisService.getUnsoldProducts(page, days, categoryId)

            set({ unsoldProducts: data })

            return totalPages
        } catch (error) {
            console.error(error)
        }
    },

    getTopCustomers: async () => {
        try {
            set({ analysisLoading: true })

            const { topCustomers } = await analysisService.getTop10Customers()
            set({ topCustomers })
        } catch (error) {
            console.error(error)
        } finally {
            set({ analysisLoading: false })
        }
    }
}))
