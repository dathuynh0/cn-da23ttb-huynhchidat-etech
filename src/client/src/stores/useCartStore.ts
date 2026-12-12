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
            set(s => ({
                carts: s.carts
                    ? { ...s.carts, items: [...s.carts.items, cart] }
                    : s.carts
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
    },

    updateQuantity: async (
        sku,
        color,
        quantity
    ) => {
        try {
            await cartService.updateQuantity(sku, color, quantity)

            set((state) => {
                return {
                    carts: {
                        ...state.carts,
                        items: state.carts?.items.map(item => item.sku === sku && item.color === color ? { ...item, quantity } : item)
                    }
                }
            })
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        }
    },

    deleteProductFromCart: async (sku, color) => {
        try {
            const { message, cart } = await cartService.deleteProductFromCart(sku, color)
            set(state => ({
                carts: state.carts
                    ? {
                        ...state.carts,
                        items: state.carts.items.filter(
                            item => !(item.sku === sku && item.color === color)
                        )
                    }
                    : state.carts
            }))

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        }
    }
}))