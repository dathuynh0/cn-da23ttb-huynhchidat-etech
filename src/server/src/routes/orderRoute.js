import express from 'express'
import {
    authorization
} from '../middlewares/authMiddleware.js'
import { 
    createOrder, 
    getOrderByUser
} from '../controllers/orderController.js'

const router = express.Router()

router.get('/me', authorization, getOrderByUser)
router.post('/', createOrder)

export default router