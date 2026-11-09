import { cartService } from "@/services/cartService";
import type { CartState } from "@/types/store";
import { toast } from "sonner";
import { create } from "zustand";

export const useCartStore = create<CartState>((set, get) => ({
    carts: null,
    cartLoading: false,

    addToCart: async (
        productId,
        sku,
        color,
        quantity
    ) => {
        try {
            set({ cartLoading: true })

            const { message, cart } = await cartService.addToCart(
                productId,
                sku,
                color,
                quantity
            )
            set((s) => ({
                carts: cart
            }))

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        } finally {
            set({ cartLoading: false })
        }
    },

    getProductFromCart: async () => {
        try {
            const { carts } = await cartService.getProductFromCart();
            set({ carts })
        } catch (error) {
            console.error(error)
        }
    }
}))