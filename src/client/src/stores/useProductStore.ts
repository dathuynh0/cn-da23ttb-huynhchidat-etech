import { productService } from "@/services/productService"
import type { ProductState } from "@/types/store"
import { toast } from "sonner"
import { create } from "zustand"

export const useProductStore = create<ProductState>((set, get) => ({
    products: [],
    total: 1,
    productLoading: false,

    getAllProduct: async (page) => {
        try {
            set({ productLoading: true })

            const { products, total } = await productService.getAllProduct(page)
            set({ products, total })
        } catch (error) {
            console.error(error)
        } finally {
            set({ productLoading: false })
        }
    },

    getProductByAdmin: async () => {
        try {
            const { products } = await productService.getProductByAdmin()
            set({ products })
        } catch (error) {
            console.error(error)
        }
    },

    getProductById: async (productId) => {
        try {
            set({ productLoading: true })

            const { product } = await productService.getProductById(productId)
            set({ products: [product] })
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        } finally {
            set({ productLoading: false })
        }
    },

    getProductBySlug: async (slug) => {
        try {
            set({ productLoading: true })

            const data = await productService.getProductBySlug(slug)

            return data
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        } finally {
            set({ productLoading: false })
        }
    },

    createProduct: async (
        categoryId,
        brandId,
        name,
        description,
        images,
        variants
    ) => {
        try {
            set({ productLoading: true })

            const { message } = await productService.createProduct(categoryId, brandId, name, description, images, variants) 

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message || 'Tạo sản phẩm thất bại')
        } finally {
            set({ productLoading: false })
        }
    },

    addVariant: async (productId, variant) => {
        try {
            set({ productLoading: true })
            
            const { message, product } = await productService.addVariant(productId, variant)
            set((state) => ({
                products: state.products.map((p) => p._id === productId ? product : p)
            }))

            toast.success(message)
            return true
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
            return false
        } finally {
            set({ productLoading: false })
        }
    },

    updateVariant: async (productId, variant) => {
        try {
            set({ productLoading: true })
            
            const { message, product } = await productService.updateVariant(productId, variant)
            set((state) => ({
                products: state.products.map((p) => p._id === productId ? product : p)
            }))

            toast.success(message)
            return true
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
            return false
        } finally {
            set({ productLoading: false })
        }
    },

    updateMainVariant: async (productId, variant) => {
        try {
            set({ productLoading: true })
            
            const { message, product } = await productService.updateMainVariant(productId, variant)
            set((state) => ({
                products: state.products.map((p) => p._id === productId ? product : p)
            }))

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        } finally {
            set({ productLoading: false })
        }
    },

    updateMainImage: async (productId, image) => {
        try {
            set({ productLoading: true })
            
            const { message, product } = await productService.updateMainImage(productId, image)
            set((state) => ({
                products: state.products.map((p) => p._id === productId ? product : p)
            }))

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        } finally {
            set({ productLoading: false })
        }
    },

    addImage: async (productId, files) => {
        try {
            set({ productLoading: true })
            
            const { message, product } = await productService.addImage(productId, files)
            set((state) => ({
                products: state.products.map((p) => p._id === productId ? product : p)
            }))

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        } finally {
            set({ productLoading: false })
        }
    },

    updateProduct: async (
        productId,
        name,
        categoryId,
        brandId,
        description
    ) => {
        try {
            set({ productLoading: true })

            const { message, product } = await productService.updateProduct(productId, name, categoryId, brandId, description)

            set((state) => ({
                products: state.products.map(p => p._id === product._id ? product : p)
            }))

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        } finally {
            set({ productLoading: false })
        }
    },

    deleteImage: async (productId, publicId) => {
        try {
            set({ productLoading: true })

            const { message, product } = await productService.deleteImage(productId, publicId)
            set((state) => ({
                products: state.products.map((p) => p._id === productId ? product : p)
            }))

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        } finally {
            set({ productLoading: false })
        }
    },
    
    deleteVariant: async (productId, variantId) => {
        try {
            set({ productLoading: true })

            const { message, product } = await productService.deleteVariant(productId, variantId)
            set((state) => ({
                products: state.products.map((p) => p._id === productId ? product : p)
            }))

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        } finally {
            set({ productLoading: false })
        }
    },

    deleteProduct: async (productId) => {
        try {
            set({ productLoading: true })

            const { message, product } = await productService.deleteProduct(productId)
            set((state) => ({
                products: state.products.filter((p) => p._id !== product._id)
            }))

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        } finally {
            set({ productLoading: false })
        }
    },

    getProduct: async (slug, page, minPrice, maxPrice) => {
        try {
            set({ productLoading: true })

            const { products, totalPage } = await productService.getProduct(slug, page, minPrice, maxPrice)

            set({ products, total: totalPage })
        } catch (error) {
            console.error(error)
        } finally {
            set({ productLoading: false })
        }
    },

    countViewProduct: async (productId) => {
        await productService.countViewProduct(productId)
    }
}))