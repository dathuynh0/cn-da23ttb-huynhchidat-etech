import api from "@/lib/axios"

export const commentService = {
    getCommentOfPost: async (postId: string) => {
        const response = await api.get(`/comments/${postId}`)
        // console.log(response.data)
        return response.data
    }
}