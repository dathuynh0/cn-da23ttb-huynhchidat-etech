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
    }
}