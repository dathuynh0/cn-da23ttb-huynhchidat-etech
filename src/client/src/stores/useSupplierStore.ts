import { create } from "zustand"
import type { SupplierState } from "@/types/store"
import { supplierService } from "@/services/supplierService"
import { toast } from "sonner"

export const useSupplierStore = create<SupplierState>((set, get) => ({
    suppliers: [],
    total: 1,
    supplierLoading: false,

    getSupplier: async (page) => {
        try {
            set({ supplierLoading: true })

            const { suppliers, total } = await supplierService.getSupplier(page)
            set({ suppliers, total })
        } catch (error) {
            console.error(error)
        } finally {
            set({ supplierLoading: false })
        }
    },

    getSupplierByUser: async () => {
        try {
            set({ supplierLoading: true })

            const { suppliers } = await supplierService.getSupplierByUser()
            set({ suppliers })
        } catch (error) {
            console.error(error)
        } finally {
            set({ supplierLoading: false })
        }
    },

    createSupplier: async (
        name,
        email,
        phone,
        province,
        ward,
        detail
    ) => {
        try {
            set({ supplierLoading: true })

            const { message } = await supplierService.createSupplier(name, email, phone, province, ward, detail)
            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message || 'Tạo thất bại')
        } finally {
            set({ supplierLoading: false })
        }
    }
}))