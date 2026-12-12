import express from 'express'
import {
    authorization
} from '../middlewares/authMiddleware.js'
import { 
    cancelOrder,
    createOrder, 
    getOrderByUser,
    getOrderStatus
} from '../controllers/orderController.js'

const router = express.Router()

router.get('/me', authorization, getOrderByUser)
router.get('/:orderId/status', getOrderStatus)
router.post('/', createOrder)
router.patch('/cancel', cancelOrder)

export default router