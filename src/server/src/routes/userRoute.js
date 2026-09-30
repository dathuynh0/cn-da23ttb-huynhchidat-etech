import express from 'express'
import {
    authorization
} from '../middlewares/authMiddleware.js'
import { 
    fetchMe
} from '../controllers/userController.js'

const router = express.Router()

router.get('/me', authorization, fetchMe)

export default router