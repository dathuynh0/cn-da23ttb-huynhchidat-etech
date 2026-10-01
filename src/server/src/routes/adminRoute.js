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

const router = express.Router()

// category routes
router.post('/categories', authorization, isAdmin, upload.single('image'), createCategory)
router.put('/categories/:categoryId', authorization, isAdmin, upload.single('image'), updateCategory)
router.patch('/categories/:categoryId/status', authorization, isAdmin, updateStatusCategory)
router.delete('/categories/:categoryId', authorization, isAdmin, deleteCategory)

export default router