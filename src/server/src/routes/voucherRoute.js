import express from 'express'
import {
    getVoucher
} from '../controllers/voucherController.js'

const router = express.Router()

router.get('/', getVoucher)

export default router