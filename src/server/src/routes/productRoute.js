import express from 'express'
import { 
    countViewProduct,
    getProduct,
    getProductByHomePage,
    getProductDetail
} from '../controllers/productController.js'

const router = express.Router()

router.get('/', getProduct)
router.get('/home-page', getProductByHomePage)
router.get('/:slug', getProductDetail)
router.patch('/count-view', countViewProduct)

export default router