import express from 'express'
import { 
    addToCart, 
    deleteProductFromCart, 
    getProductFromCart,
    updateQuantityCart
} from '../controllers/cartController.js'
import {
    authorization
} from '../middlewares/authMiddleware.js'

const router = express.Router()

router.get('/', authorization, getProductFromCart)
router.post('/', authorization, addToCart)
router.patch('/quantity', authorization, updateQuantityCart)
router.put('/', authorization, deleteProductFromCart)

export default router