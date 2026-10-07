import express from 'express'
import {
    authorization
} from '../middlewares/authMiddleware.js'
import { 
    addVoucher,
    changePassword,
    fetchMe,
    uploadAvatar
} from '../controllers/userController.js'
import {
    upload
} from '../middlewares/uploadMiddleware.js'

const router = express.Router()

router.get('/me', authorization, fetchMe)
router.post('/voucher', authorization, addVoucher)
router.patch('/change-password', authorization, changePassword)
router.patch('/upload-avatar', authorization, upload.single('avatar'), uploadAvatar)

export default router