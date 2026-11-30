import api from "@/lib/axios";
import type { Variant } from "@/types/other";
import type { Avatar } from "@/types/user";

export const productService = {
    getAllProduct: async (page: number) => {
        const response = await api.get(`/admin/products?page=${page}`, { withCredentials: true })

        return response.data
    },

    getProductByAdmin: async () => {
        const response = await api.get(`/admin/products/all`, { withCredentials: true })

        return response.data
    },

    getProductById: async (productId: string) => {
        const response = await api.get(`/admin/products/${productId}`, { withCredentials: true })

        return response.data
    },

    getProductBySlug: async (slug: string) => {
        const response = await api.get(`/products/${slug}`)

        return response.data
    },

    createProduct: async (
        categoryId: string,
        brandId: string,
        name: string,
        description: string,
        images: FileList, 
        variants: Variant[]
    ) => {
        const formData = new FormData()

        formData.append('categoryId', categoryId)
        formData.append('brandId', brandId)
        formData.append('name', name)
        formData.append('description', description)

        Array.from(images).forEach(file => {
            formData.append('images', file)
        })
        
        formData.append('variants', JSON.stringify(variants))

        const response = await api.post('/admin/products', formData, { withCredentials: true })

        return response.data
    },

    addVariant: async (productId: string, variant: Variant) => {
        const response = await api.post('/admin/products/variant', {
            productId,
            variant
        }, { withCredentials: true })

        return response.data
    },

    updateVariant: async (productId: string, variant: Variant) => {
        const response = await api.put('/admin/products/variant', {
            productId,
            variant
        }, { withCredentials: true })

        return response.data
    },

    updateMainVariant: async (productId: string, variant: Variant) => {
        const response = await api.patch('/admin/products/main-variant', {
            productId,
            variant
        }, { withCredentials: true })

        return response.data
    },

    updateMainImage: async (productId: string, image: Avatar) => {
        const response = await api.patch(`/admin/products/main-image`, {
            productId,
            image
        }, { withCredentials: true })

        return response.data
    },

    addImage: async (productId: string, files: FileList) => {
        const formData = new FormData()
        Array.from(files).map(file => {
            formData.append('images', file)
        })

        const response = await api.patch(`/admin/products/${productId}/image`, formData, { withCredentials: true })

        return response.data
    },

    updateProduct: async (
        productId: string,
        name: string,
        categoryId: string,
        brandId: string,
        description: string
    ) => {
        const response = await api.put('/admin/products', {
            productId,
            name,
            categoryId,
            brandId,
            description
        }, { withCredentials: true })

        return response.data
    },

    deleteImage: async (productId: string, publicId: string) => {
        const response = await api.delete(`/admin/products/${productId}/image/${encodeURIComponent(publicId)}`, { withCredentials: true })

        return response.data
    },

    deleteVariant: async (productId: string, variantId: string) => {
        const response = await api.delete(`/admin/products/${productId}/variant/${variantId}`, { withCredentials: true })

        return response.data
    },

    deleteProduct: async (productId: string) => {
        const response = await api.delete(`/admin/products/${productId}`, { withCredentials: true })

        return response.data
    },

    getProduct: async (
        slug?: string,
        page: number = 1,
        minPrice?: number,
        maxPrice?: number,
        search?: string
    ) => {
        const response = await api.get('/products', {
            params: {
                slug: slug ?? undefined,
                page,
                minPrice: minPrice ?? undefined,
                maxPrice: maxPrice ?? undefined,
                search: search ?? undefined
            },
        })

        return response.data
    },

    countViewProduct: async (productId: string) => {
        await api.patch('/products/count-view', {
            productId
        })
    }
}