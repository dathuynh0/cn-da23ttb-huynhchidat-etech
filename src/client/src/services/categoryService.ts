import api from "@/lib/axios"

export const categoryService = {
    getCategory: async () => {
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

    deleteCategory: async (categoryId) => {
        const response = await api.delete(`/admin/categories/${categoryId}`, { withCredentials: true })

        return response.data
    }
}