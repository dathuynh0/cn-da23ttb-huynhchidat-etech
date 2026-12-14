import api from "@/lib/axios"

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
            fullName,
            phone,
            email,
            productName,
            storage,
            color,
            note
        })

        return response.data
    },

    getReservations: async (page: number, status: string) => {
        const response = await api.get('/admin/reservations', {
            params: {
                page,
                status
            }
        })

        return response.data
    },

    updateReservationStatus: async (reservationId: string, status: string) => {
        const response = await api.patch(`/admin/reservations/${reservationId}`, {
            status
        })

        return response.data
    }
}