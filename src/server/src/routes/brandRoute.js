import express from 'express'
import { getBrandByUser } from '../controllers/brandController.js'

const router = express.Router()

router.get('/', getBrandByUser)

export default router