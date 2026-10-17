import { productService } from "@/services/productService"
import type { ProductState } from "@/types/store"
import { toast } from "sonner"
import { create } from "zustand"

export const useProductStore = create<ProductState>((set, get) => ({
    productLoading: false,

    createProduct: async (
        categoryId,
        brandId,
        supplierId,
        name,
        description,
        images,
        variants
    ) => {
        try {
            set({ productLoading: true })

            const { message } = await productService.createProduct(categoryId, brandId, supplierId, name, description, images, variants) 

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message || 'Tạo sản phẩm thất bại')
        } finally {
            set({ productLoading: false })
        }
    }
}))