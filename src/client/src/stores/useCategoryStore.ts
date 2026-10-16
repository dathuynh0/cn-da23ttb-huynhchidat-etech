import { create } from 'zustand'
import type { CategoryState } from '@/types/store'
import { categoryService } from '@/services/categoryService'
import { toast } from 'sonner'

export const useCategoryStore = create<CategoryState>((set, get) => ({
    categories: [],
    categoriesAdmin: [],
    total: 1,
    categoryLoading: false,

    getCategoriesUser: async () => {
        try {
            const { categories } = await categoryService.getCategoriesUser()

            set({ categories })
        } catch (error) {
            console.error(error)
        }
    },

    getCategories: async (currentPage) => {
        try {
            set({ categoryLoading: true })
            
            const { categories, total } = await categoryService.getCategory(currentPage)
            set({ categoriesAdmin: categories, total })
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
                    categoriesAdmin: [...state.categoriesAdmin, category]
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

    updateCategory: async (
        categoryId,
        name,
        description,
        image,
        status
    ) => {
        try {
            set({ categoryLoading: true })

            const { message, category } = await categoryService.updateCategory(categoryId, name, description, image, status)

            if (category.parentId) {
                set(state => ({
                    categoriesAdmin: state.categoriesAdmin.map(parent =>
                    parent._id === category.parentId
                        ? {
                            ...parent,
                            children: parent.children?.map(c =>
                            c._id === categoryId ? { ...c, ...category } : c
                            ),
                        }
                        : parent
                    ),
                }));

            } {
                set(state => ({
                    categoriesAdmin: state.categoriesAdmin.map(c => c._id === categoryId ? { ...c, ...category } : c)
                }))
            }

            toast.success(message || 'Cập nhật danh mục thành công')
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message || 'Cập nhật danh mục thất bại')
        } finally {
            set({ categoryLoading: false })
        }
    },

    deleteCategory: async (categoryId) => {
        try {
            set({ categoryLoading: true })

            const { message, category } = await categoryService.deleteCategory(categoryId)
            set(state => ({
                categoriesAdmin: state.categoriesAdmin
                .filter(c => c._id !== category._id)
                .map(c => ({
                    ...c,
                    children: c.children?.filter(ch => ch._id !== category._id) || [],
                })),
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