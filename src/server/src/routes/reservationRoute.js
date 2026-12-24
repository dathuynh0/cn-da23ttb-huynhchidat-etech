import express from 'express'
import {
    createReservation,
    getPaymentStatus,
} from '../controllers/reservationController.js'

const router = express.Router()

router.post('/', createReservation)
router.get('/status/:code', getPaymentStatus)

export default router