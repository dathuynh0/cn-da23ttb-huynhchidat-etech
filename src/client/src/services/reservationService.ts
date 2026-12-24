import api from "@/lib/axios"
import type { DepositMethod } from "@/types/other"

export const reservationService = {
    createReservation: async (
        fullName: string,
        phone: string,
        email: string,
        productName: string,
        storage: string,
        color: string,
        note: string
    ) => {
        const response = await api.post('/reservations', {
            fullName, phone, email, productName, storage, color, note
        })
        return response.data
    },

    getReservations: async (page: number, status: string, paymentStatus?: string) => {
        const response = await api.get('/admin/reservations', {
            params: { page, status, paymentStatus }
        })
        return response.data
    },

    updateReservationStatus: async (reservationId: string, status: string, cancelReason?: string) => {
        const response = await api.patch(`/admin/reservations/${reservationId}`, { status, cancelReason })
        return response.data
    },

    confirmDeposit: async (reservationId: string, method: DepositMethod, transactionId?: string) => {
        const response = await api.patch(`/admin/reservations/${reservationId}/deposit`, { method, transactionId })
        return response.data
    },

    markRefunded: async (reservationId: string) => {
        const response = await api.patch(`/admin/reservations/${reservationId}/refund`)
        return response.data
    }
}