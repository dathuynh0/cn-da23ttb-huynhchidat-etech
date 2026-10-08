import express from 'express'
import { 
    vnpayReturn 
} from '../controllers/paymentController.js'

const router = express.Router()

router.get('/vnpay/return', vnpayReturn)

export default router