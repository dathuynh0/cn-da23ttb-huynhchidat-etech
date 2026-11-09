import { reviewService } from "@/services/reviewService";
import type { ReviewState } from "@/types/store";
import { toast } from "sonner";
import { create } from "zustand";

export const useReviewStore = create<ReviewState>((set, get) => ({
    reviews: [],

    getReviewOfProduct: async (productId) => {
        try {
            const { reviews } = await reviewService.getReviewOfProduct(productId)

            set({ reviews })
        } catch (error) {
            console.error(error)
        }
    },

    likeReview: async (reviewId) => {
        try {
            const { review } = await reviewService.likeReview(reviewId)
            set((s) => ({
                reviews: s.reviews.map(r => r._id === review._id ? review : r)
            }))
        } catch (error) {
            console.error(error)
        }
    },

    dislikeReview: async (reviewId) => {
        try {
            const { review } = await reviewService.dislikeBy(reviewId)
            set((s) => ({
                reviews: s.reviews.map(r => r._id === review._id ? review : r)
            }))
        } catch (error) {
            console.error(error)
        }
    },

    createReview: async (reviewId, rating, content) => {
        try {
            const { message, productReview } = await reviewService.createReview(reviewId, rating, content)
            set((s) => ({
                reviews: [productReview, ...s.reviews]
            }))

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        }
    },

    deleteReview: async (reviewId) => {
        try {
            const { message } = await reviewService.deleteReview(reviewId)

            set((s) => ({
                reviews: s.reviews.filter(r => r._id !== reviewId)
            }))

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        }
    },

    deleteReviewForMe: async (reviewId) => {
        try {
            const { message } = await reviewService.deleteReviewForMe(reviewId)

            set((s) => ({
                reviews: s.reviews.filter(r => r._id !== reviewId)
            }))

            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        }
    }
}))