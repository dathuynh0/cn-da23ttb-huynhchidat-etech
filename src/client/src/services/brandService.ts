import api from "@/lib/axios"

export const brandService = {
    getBrand: async (page: number) => {
        const response = await api.get(`/admin/brands?page=${page}`, { withCredentials: true })

        return response.data
    },

    getBrandByUser: async () => {
        const response = await api.get('/brands', { withCredentials: true })

        return response.data
    },

    createBrand: async (
        name: string,
        description: string,
        logo: FileList
    ) => {
        const formData = new FormData()

        formData.append('name', name)
        formData.append('description', description)
        formData.append('logo', logo[0])
        
        const response = await api.post('/admin/brands', formData, { withCredentials: true })

        return response.data
    },

    updateBrand: async (
        brandId: string,
        name: string,
        description: string,
        logo: FileList,
        status: string
    ) => {
        const formData = new FormData()

        formData.append('name', name)
        formData.append('description', description)
        if (logo) {
            formData.append('logo', logo[0])
        }
        formData.append('status', status)

        const response = await api.put(`/admin/brands/${brandId}`, formData, { withCredentials: true })

        return response.data
    },

    deleteBrand: async (brandId: string) => {
        const response = await api.delete(`/admin/brands/${brandId}`, { withCredentials: true })

        return response.data
    }
}