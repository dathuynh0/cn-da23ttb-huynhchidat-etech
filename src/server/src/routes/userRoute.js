import express from 'express'
import {
    authorization
} from '../middlewares/authMiddleware.js'
import { 
    addVoucher,
    changePassword,
    fetchMe,
    updateProfile,
    uploadAvatar
} from '../controllers/userController.js'
import {
    upload
} from '../middlewares/uploadMiddleware.js'
import { 
    getOrderByUser 
} from '../controllers/orderController.js'

const router = express.Router()

router.get('/me', authorization, fetchMe)
router.get('/orders', authorization, getOrderByUser)
router.post('/voucher', authorization, addVoucher)
router.patch('/change-password', authorization, changePassword)
router.patch('/upload-avatar', authorization, upload.single('avatar'), uploadAvatar)
router.put('/profile', authorization, updateProfile)

export default router