import express from 'express'
import {
    authorization
} from '../middlewares/authMiddleware.js'
import { 
    createMessage, 
    fetchMessage 
} from '../controllers/geminiController.js'

const router = express.Router()

router.get('/', authorization, fetchMessage)
router.post('/', authorization, createMessage)

export default router