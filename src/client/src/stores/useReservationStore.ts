import { reservationService } from "@/services/reservationService";
import type { Reservation } from "@/types/other";
import type { ReservationState } from "@/types/store";
import { isAxiosError } from "axios";
import { toast } from "sonner";
import { create } from "zustand";

const showError = (error: unknown) => {
    console.error(error)
    toast.error((isAxiosError(error) && error.response?.data?.message) || 'Có lỗi xảy ra, vui lòng thử lại')
}

export const useReservation = create<ReservationState>((set) => {
    const replace = (reservation: Reservation) =>
        set((state) => ({
            reservations: state.reservations.map(r => r._id === reservation._id ? reservation : r)
        }))

    return {
        reservations: [],
        total: 1,

        createReservation: async (fullName, phone, email, productName, storage, color, note) => {
            const { message, data } = await reservationService.createReservation(fullName, phone, email, productName, storage, color, note)
            toast.success(message)
            return data
        },

        getReservations: async (page, status, paymentStatus) => {
            try {
                const { reservations, totalPages } = await reservationService.getReservations(page, status, paymentStatus)
                set({ reservations, total: totalPages })
            } catch (error) {
                showError(error)
            }
        },

        updateReservationStatus: async (reservationId, status, cancelReason) => {
            try {
                const { reservation } = await reservationService.updateReservationStatus(reservationId, status, cancelReason)
                replace(reservation)
                toast.success('Cập nhật trạng thái thành công')
            } catch (error) {
                showError(error)
            }
        },

        confirmDeposit: async (reservationId, method, transactionId) => {
            try {
                const { reservation } = await reservationService.confirmDeposit(reservationId, method, transactionId)
                replace(reservation)
                toast.success('Đã xác nhận tiền cọc')
            } catch (error) {
                showError(error)
            }
        },

        markRefunded: async (reservationId) => {
            try {
                const { reservation } = await reservationService.markRefunded(reservationId)
                replace(reservation)
                toast.success('Đã đánh dấu hoàn cọc')
            } catch (error) {
                showError(error)
            }
        },
    }
})