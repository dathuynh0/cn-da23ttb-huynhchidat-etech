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

    getImport: async (page: string, search: string) => {
        const response = await api.get('/admin/imports', {
            params: {
                page,
                search
            }
        })

        return response.data
    }
}