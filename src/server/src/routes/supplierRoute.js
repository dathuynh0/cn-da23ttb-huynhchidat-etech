import express from 'express'
import { getSupplierByUser } from '../controllers/supplierController.js'

const router = express.Router()

router.get('/', getSupplierByUser)

export default router