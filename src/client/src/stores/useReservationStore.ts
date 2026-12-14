import { reservationService } from "@/services/reservationService";
import type { ReservationState } from "@/types/store";
import { toast } from "sonner";
import { create } from "zustand";

export const useReservation = create<ReservationState>((set) => ({
    reservations: [],
    total: 1,

    createReservation: async (fullName, phone, email, productName, storage, color, note) => {
        try {
            const { message } = await reservationService.createReservation(fullName, phone, email, productName, storage, color, note)

            toast.success(message)
        } catch (error) {
            console.error(error)
        }
    },

    getReservations: async (page, status) => {
        try {
            const { reservations, totalPage } = await reservationService.getReservations(page, status)

            set({ reservations, total: totalPage })
        } catch (error) {
            console.error(error)
        }
    },

    updateReservationStatus: async (reservationId, status) => {
        try {
            const { reservation } = await reservationService.updateReservationStatus(reservationId, status)

            set((state) => ({
                reservations: state.reservations.map(r => r._id === reservationId ? reservation : r)
            }))

            toast.success('Cập nhật trạng thái thành công')
        } catch (error) {
            console.error(error)
        }
    },
}))