import express from 'express'
import {
    authorization
} from '../middlewares/authMiddleware.js'
import { 
    createOrder 
} from '../controllers/orderController.js'

const router = express.Router()

router.post('/', authorization, createOrder)

export default router