import { importReceiptService } from "@/services/importReceiptService"
import type { ImportReceiptState } from "@/types/store"
import { toast } from "sonner"
import { create } from "zustand"

export const useImportReceiptStore = create<ImportReceiptState>((set, get) => ({
    importReceipts: [],
    total: 1,
    importLoading: false,

    createImportReceipt: async (
        supplierId,
        items,
        note
    ) => {
        try {
            set({ importLoading: true })

            const { message, importReceipt } = await importReceiptService.createImportReceipt(supplierId, items, note)
            set((state) => ({
                importReceipts: [...state.importReceipts, importReceipt]
            }))

            toast.success(message)
            return true
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
            return false
        } finally {
            set({ importLoading: false })
        }
    },

    getImport: async (page) => {
        try {
            set({ importLoading: true })

            const { importReceipts, total } = await importReceiptService.getImport(page)
            set({ importReceipts, total })
        } catch (error) {
            console.error(error)
        } finally {
            set({ importLoading: false })
        }
    }
}))