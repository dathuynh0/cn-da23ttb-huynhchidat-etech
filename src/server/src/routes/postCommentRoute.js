import express from 'express'
import { 
    createComment,
    editComment,
    getCommentOfPost 
} from '../controllers/postCommentController.js'
import {
    authorization
} from '../middlewares/authMiddleware.js'

const router = express.Router()

router.get('/:postId', getCommentOfPost)
router.post('/:postId', authorization, createComment)
router.put('/', authorization, editComment)

export default router