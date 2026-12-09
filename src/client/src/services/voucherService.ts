import api from "@/lib/axios"

export const voucherService = {
    getAllVoucher: async (page: number) => {
        const response = await api.get('/admin/vouchers', { withCredentials: true });

        return response.data
    },

    getVoucher: async () => {
        const response = await api.get('/vouchers')

        return response.data
    },

    createVoucher: async (
        code: string,
        name: string,
        description: string,
        disCountType: string,
        discountValue: string,
        minOrderValue: number,
        startDate: Date,
        endDate: Date,
        totalQuantity: number
    ) => {
        const response = await api.post('/admin/vouchers', {
            code,
            name,
            description,
            disCountType,
            discountValue,
            minOrderValue,
            startDate,
            endDate,
            totalQuantity
        }, { withCredentials: true })

        return response.data
    },

    updateVoucher: async (
        voucherId: string,
        code: string,
        name: string,
        description: string,
        disCountType: string,
        discountValue: number,
        minOrderValue: number,
        startDate: Date,
        endDate: Date,
        totalQuantity: number,
        status: string
    ) => {
        const response = await api.put('/admin/vouchers', {
            voucherId,
            code,
            name,
            description,
            disCountType,
            discountValue,
            minOrderValue,
            startDate,
            endDate,
            totalQuantity,
            status
        }, { withCredentials: true })

        return response.data
    },

    deleteVoucher: async (voucherId: string) => {
        const response = await api.delete(`/admin/vouchers/${voucherId}`, { withCredentials: true })

        return response.data
    }
}