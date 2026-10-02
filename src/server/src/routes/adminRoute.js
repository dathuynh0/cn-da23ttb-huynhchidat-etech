import express from 'express'
import {
    authorization,
    isAdmin
} from '../middlewares/authMiddleware.js'
import {
    upload
} from '../middlewares/uploadMiddleware.js'
import { 
    createCategory, 
    deleteCategory, 
    updateCategory, 
    updateStatusCategory
} from '../controllers/categoryController.js'
import { 
    createBrand, 
    getAllBrand,
    updateBrand,
    deleteBrand,
    updateStatusBrand
} from '../controllers/brandController.js'
import { 
    createProduct 
} from '../controllers/productController.js'
import { 
    createSupplier 
} from '../controllers/supplierController.js'

const router = express.Router()

// category routes
router.post('/categories', authorization, isAdmin, upload.single('image'), createCategory)
router.put('/categories/:categoryId', authorization, isAdmin, upload.single('image'), updateCategory)
router.patch('/categories/:categoryId/status', authorization, isAdmin, updateStatusCategory)
router.delete('/categories/:categoryId', authorization, isAdmin, deleteCategory)

// brand routes
router.get('/brands', authorization, isAdmin, getAllBrand)
router.post('/brands', authorization, isAdmin, upload.single('logo'), createBrand)
router.put('/brands/:brandId', authorization, isAdmin, upload.single('logo'), updateBrand)
router.patch('/brands/:brandId/status', authorization, isAdmin, updateStatusBrand)
router.delete('/brands/:brandId', authorization, isAdmin, deleteBrand)

// supplier routes
router.post('/supplies', authorization, isAdmin, createSupplier)

// product routes
router.post('/products', authorization, isAdmin, upload.array('images'), createProduct)

export default router