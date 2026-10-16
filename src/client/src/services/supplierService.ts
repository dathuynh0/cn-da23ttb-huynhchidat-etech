import api from "@/lib/axios"

export const supplierService = {
    getSupplier: async (page: number) => {
        const response = await api.get(`/admin/suppliers?page=${page}`, { withCredentials: true })

        return response.data
    },

    getSupplierByUser: async () => {
        const response = await api.get('/suppliers/', { withCredentials: true })

        return response.data
    },

    createSupplier: async (
        name: string,
        email: string,
        phone: string,
        province: string,
        ward: string,
        detail: string
    ) => {
        const response = await api.post('/admin/suppliers', {
            name,
            email,
            phone,
            province,
            ward,
            detail
        },
        { withCredentials: true })

        return response.data
    }
}