import { commentService } from "@/services/commentService";
import type { CommentState } from "@/types/store";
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
    }
}))