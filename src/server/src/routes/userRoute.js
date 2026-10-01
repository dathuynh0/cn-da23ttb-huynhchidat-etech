import express from 'express'
import {
    authorization
} from '../middlewares/authMiddleware.js'
import { 
    changePassword,
    fetchMe,
    uploadAvatar
} from '../controllers/userController.js'
import {
    upload
} from '../middlewares/uploadMiddleware.js'

const router = express.Router()

router.get('/me', authorization, fetchMe)
router.patch('/change-password', authorization, changePassword)
router.patch('/upload-avatar', authorization, upload.single('avatar'), uploadAvatar)

export default router