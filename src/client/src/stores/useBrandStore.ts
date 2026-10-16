import { brandService } from "@/services/brandService"
import type { BrandState } from "@/types/store"
import { toast } from "sonner"
import { create } from "zustand"

export const useBrandStore = create<BrandState>((set, get) => ({
    brands: [],
    total: 1,
    brandLoading: false,

    getBrand: async (page) => {
        try {
            set({ brandLoading: true })

            const { brands, total } = await brandService.getBrand(page)
            set({ brands, total })
        } catch (error) {
            console.error(error)
        } finally {
            set({ brandLoading: false })
        }
    },

    getBrandByUser: async () => {
        try {
            set({ brandLoading: true })

            const { brands } = await brandService.getBrandByUser()

            set({ brands })
        } catch (error) {
            console.error(error)
        } finally {
            set({ brandLoading: false })
        }
    },

    createBrand: async (
        name,
        description,
        logo
    ) => {
        try {
            set({ brandLoading: true })

            const { message, brand } = await brandService.createBrand(name, description, logo)
            set((state) => ({
                brands: [...state.brands, brand]
            }))

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message || 'Tạo thất bại')
        } finally {
            set({ brandLoading: false })
        }
    },

    updateBrand: async (
        brandId,
        name,
        description,
        logo,
        status
    ) => {
        try {
            set({ brandLoading: true })

            const { message, brand } = await brandService.updateBrand(brandId, name, description, logo, status)
            set((state) => ({
                brands: state.brands.map(b => b._id === brand._id ? { ...b, ...brand } : b)
            }))

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message || 'Cập nhật thất bại')
        } finally {
            set({ brandLoading: false })
        }
    },

    deleteBrand: async (brandId) => {
        try {
            set({ brandLoading: true })

            const { brand, message } = await brandService.deleteBrand(brandId)
            set((state) => ({
                brands: state.brands.filter(b => b._id !== brand._id)
            }))

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        } finally {
            set({ brandLoading: false })
        }
    }
}))