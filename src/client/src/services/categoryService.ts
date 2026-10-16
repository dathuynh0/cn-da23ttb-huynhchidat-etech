import api from "@/lib/axios"

export const categoryService = {
    getCategory: async (page: number = 1) => {
        const response = await api.get(`/admin/categories?page=${page}`, { withCredentials: true })

        return response.data
    },

    getCategoriesUser: async () => {
        const response = await api.get('/categories', { withCredentials: true })

        return response.data
    },

    createCategory: async (
        name: string, 
        description: string, 
        parentId: string, 
        image: FileList
    ) => {
        const formData = new FormData()

        formData.append('name', name)
        formData.append('description', description)
        formData.append('parentId', parentId)
        formData.append('image', image[0])

        const response = await api.post('/admin/categories/', formData, { withCredentials: true })

        return response.data
    },

    updateCategory: async (
        categoryId: string,
        name: string, 
        description: string,
        image: FileList | null,
        status: string
    ) => {
        const formData = new FormData()

        formData.append('name', name)
        formData.append('description', description)
        formData.append('status', status)
        if (image) {
            formData.append('image', image[0])
        }

        const response = await api.put(`/admin/categories/${categoryId}`, formData, { withCredentials: true })

        return response.data
    },

    deleteCategory: async (categoryId: string) => {
        const response = await api.delete(`/admin/categories/${categoryId}`, { withCredentials: true })

        return response.data
    }
}