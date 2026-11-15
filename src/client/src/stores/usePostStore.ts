import { postService } from "@/services/postService"
import type { PostState } from "@/types/store"
import { toast } from "sonner"
import { create } from "zustand"

export const usePostStore = create<PostState>((set, get) => ({
    posts: [],
    total: 0,
    postLoading: false,

    getAllPost: async (page) => {
        try {
            set({ postLoading: true })

            const { posts, totalPage } = await postService.getAllPost(page)

            set({ posts, total: totalPage })
        } catch (error) {
            console.error(error)
        } finally {
            set({ postLoading: false })
        }
    },

    createPost: async (
        title,
        content,
        thumbnail,
        tags
    ) => {
        try {
            set({ postLoading: true })

            const { message, post } = await postService.createPost(title, content, thumbnail, tags)
            set((state) => ({
                posts: [...state.posts, post]
            }))
            toast.success(message)
            return true
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
            return false
        } finally {
            set({ postLoading: false })
        }
    },

    updatePost: async (
        postId,
        title,
        content,
        status,
        thumbnail,
        tags
    ) => {
        try {
            set({ postLoading: true })

            const { message, post } = await postService.updatePost(postId, title, content, status, thumbnail, tags)
            set((state) => ({
                posts: state.posts.map(p => p._id === post._id ? post : p)
            }))
            toast.success(message)
            return true
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
            return false
        } finally {
            set({ postLoading: false })
        }
    },

    deletePost: async (postId) => {
        try {
            set({ postLoading: true })

            const { message, post } = await postService.deletePost(postId)
            set((state) => ({
                posts: state.posts.filter(p => p._id !== post._id )
            }))
            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        } finally {
            set({ postLoading: false })
        }
    },

    getAllPostUser: async (page, tag) => {
        try {
            const { posts, totalPage } = await postService.getAllPostUser(page, tag)
            set({ posts, total: totalPage })
        } catch (error) {
            console.error(error)
        }
    },

    getPostBySlug: async (slug) => {
        try {
            const response = await postService.getPostBySlug(slug)

            return response
        } catch (error) {
            console.error(error)
        }
    },

    increaseCountView: async (postId) => {
        try {
            await postService.increaseCountView(postId)
        } catch (error) {
            console.error(error)
        }
    },

    likePost: async (postId) => {
        try {
            const { post } = await postService.likePost(postId)
            
            // toast.success(message)
            return post
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        }
    },

    dislikePost: async (postId) => {
        try {
            const { post } = await postService.dislikePost(postId)
            
            // toast.success(message)
            return post
        } catch (error) {
            console.error(error)
            toast.error(error.response.data.message)
        }
    }
}))