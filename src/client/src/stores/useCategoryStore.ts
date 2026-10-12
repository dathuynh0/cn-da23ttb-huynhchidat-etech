import { create } from 'zustand'
import type { CategoryState } from '@/types/store'
import { categoryService } from '@/services/categoryService'
import { toast } from 'sonner'

export const useCategoryStore = create<CategoryState>((set, get) => ({
    categories: [],
    categoryLoading: false,

    getCategories: async () => {
        try {
            set({ categoryLoading: true })

            const { categories } = await categoryService.getCategory()
            set({ categories })
        } catch (error) {
            console.error(error)
        } finally {
            set({ categoryLoading: false })
        }
    },

    createCategory: async (
        name,
        description,
        parentId,
        image
    ) => {
        try {
            set({ categoryLoading: true })

            const { message, category } = await categoryService.createCategory(name, description, parentId, image)
            if (!parentId) {
                set((state) => ({
                    categories: [...state.categories, category]
                }))
            }

            toast.success(message || 'Tạo danh mục thành công')
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message || 'Tạo danh mục thất bại')
        } finally {
            set({ categoryLoading: false })
        }
    },

    deleteCategory: async (categoryId) => {
        try {
            set({ categoryLoading: true })

            const { message, category } = await categoryService.deleteCategory(categoryId)
            set((state) => ({
                categories: state.categories.filter(c => c._id !== category._id)
            }))
            toast.success(message || 'Xóa danh mục thất bại')
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message || 'Xóa danh mục thất bại')
        } finally {
            set({ categoryLoading: false })
        }
    }
}))