import express from 'express'
import { authorization } from '../middlewares/authMiddleware.js'
import { 
    createReview, 
    deleteReviewMe, 
    dislikeReview, 
    getReviewOfProduct,
    likeReview
} from '../controllers/productReviewController.js'

const router = express.Router()

router.get('/:productId', getReviewOfProduct)
router.post('/', authorization, createReview)
router.patch('/:reviewId/like', authorization, likeReview)
router.patch('/:reviewId/dislike', authorization, dislikeReview)
router.delete('/:reviewId/me', authorization, deleteReviewMe)

export default router