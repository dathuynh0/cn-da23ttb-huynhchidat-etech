import api from "@/lib/axios";
import type { Variant } from "@/types/other";

export const productService = {
    createProduct: async (
        categoryId: string,
        brandId: string,
        supplierId: string,
        name: string,
        description: string,
        images: FileList, 
        variants: Variant[]
    ) => {
        const formData = new FormData()

        formData.append('categoryId', categoryId)
        formData.append('brandId', brandId)
        formData.append('supplierId', supplierId)
        formData.append('name', name)
        formData.append('description', description)

        Array.from(images).forEach(file => {
            formData.append('images', file)
        })
        
        formData.append('variants', JSON.stringify(variants))

        const response = await api.post('/admin/products', formData, { withCredentials: true })

        return response.data
    }
}