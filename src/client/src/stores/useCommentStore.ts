import { commentService } from "@/services/commentService";
import type { CommentState } from "@/types/store";
import { toast } from "sonner";
import { create } from "zustand";

export const useCommentStore = create<CommentState>((set, get) => ({
    comments: [],

    getCommentOfPost: async (postId) => {
        try {
            const { comments } = await commentService.getCommentOfPost(postId)

            set({ comments })
        } catch (error) {
            console.error(error)
        }
    },

    createComment: async (content, postId) => {
        try {
            const { message, comment } = await commentService.createComment(content, postId)
            set((s) => ({
                comments: [comment, ...s.comments]
            }))

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        }
    },

    deleteCommentForMe: async (commentId) => {
        try {
            const { message } = await commentService.deleteCommentForMe(commentId)
            set((s) => ({
                comments: s.comments.filter(c => c._id !== commentId)
            }))

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        }
    },

    deleteComment: async (commentId) => {
        try {
            const { message } = await commentService.deleteComment(commentId)
            set((s) => ({
                comments: s.comments.filter(c => c._id !== commentId)
            }))

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        }
    }
}))