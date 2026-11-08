import api from "@/lib/axios"

export const reviewService = {
    getReviewOfProduct: async (productId: string) => {
        const response = await api.get(`/reviews/${productId}`, { withCredentials: true })

        return response.data
    },

    likeReview: async (reviewId: string) => {
        const response = await api.patch(`/reviews/${reviewId}/like`, {}, { withCredentials: true })

        return response.data
    },

    dislikeBy: async (reviewId: string) => {
        const response = await api.patch(`/reviews/${reviewId}/dislike`, {}, { withCredentials: true })

        return response.data
    },

    createReview: async (productId: string, rating: number, content: string) => {
        const response = await api.post('/reviews', {
            productId,
            rating,
            content
        }, { withCredentials: true })

        return response.data
    }
}