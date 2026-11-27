import api from "@/lib/axios"

export const commentService = {
    getCommentOfPost: async (postId: string) => {
        const response = await api.get(`/comments/${postId}`)
        // console.log(response.data)
        return response.data
    },

    createComment: async (content: string, postId: string) => {
        const response = await api.post(`/comments/${postId}`, { content }, { withCredentials: true })

        return response.data
    },

    deleteCommentForMe: async (commentId: string) => {
        const response = await api.delete(`/comments/${commentId}`)

        return response.data
    },
    
    deleteComment: async (commentId: string) => {
        const response = await api.delete(`/admin/comments/${commentId}`)

        return response.data
    }
}