import api from "@/lib/axios"

export const importReceiptService = {
    createImportReceipt: async (
        supplierId: string,
        items: [],
        note: string
    ) => {
        const response = await api.post('/admin/imports', {
            supplierId,
            items,
            note
        }, { withCredentials: true })

        return response.data
    },

    getImport: async (page: string) => {
        const response = await api.get('/admin/imports', { withCredentials: true })

        return response.data
    }
}