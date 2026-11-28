import express from 'express'
import {
    authorization
} from '../middlewares/authMiddleware.js'
import { 
    cancelOrder,
    createOrder, 
    getOrderByUser
} from '../controllers/orderController.js'

const router = express.Router()

router.get('/me', authorization, getOrderByUser)
router.post('/', createOrder)
router.patch('/cancel', cancelOrder)

export default router