import api from "@/lib/axios"

export const cartService = {
    addToCart: async (
        productId: string,
        sku: string,
        color: string, 
        quantity: number
    ) => {
        const response = await api.post('/carts', {
            productId,
            sku,
            color,
            quantity
        }, { withCredentials: true })

        return response.data
    },

    getProductFromCart: async () => {
        const response = await api.get('/carts', { withCredentials: true })

        return response.data
    },

    updateQuantity: async (
        sku: string,
        color: string,
        quantity: number
    ) => {
        const response = await api.patch('/carts/quantity', {
            sku,
            color,
            quantity
        }, { withCredentials: true })

        return response.data
    },

    deleteProductFromCart: async (sku: string, color: string) => {
        const response = await api.put('/carts', {
            sku,
            color
        }, { withCredentials: true })

        return response.data
    }
}