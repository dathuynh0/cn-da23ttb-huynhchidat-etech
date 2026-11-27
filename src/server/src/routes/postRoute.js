import express from 'express'
import { 
    dislikePost,
    getAllPost, 
    getAllPostUser, 
    getPostBySlug, 
    increaseCountView,
    likePost
} from '../controllers/postController.js'
import {
    authorization
} from '../middlewares/authMiddleware.js'

const router = express.Router()

router.get('/', getAllPostUser)
router.get('/:slug', getPostBySlug)
router.patch('/increase', increaseCountView)
router.patch('/:postId/like', authorization, likePost)
router.patch('/:postId/dislike', authorization, dislikePost)

export default router