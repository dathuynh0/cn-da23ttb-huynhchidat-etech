import express from 'express'
import { 
    changePassword,
    login, 
    logout, 
    refresh, 
    register 
} from '../controllers/authController.js'
import {
    authorization
} from '../middlewares/authMiddleware.js'

const router = express.Router()

router.post('/register', register)
router.post('/login', login)
router.post('/logout', logout)
router.post('/refresh', refresh)
router.patch('/change-password', authorization, changePassword)

export default router