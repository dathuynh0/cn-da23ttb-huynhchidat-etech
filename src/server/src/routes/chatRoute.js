import express from 'express'
import { 
    createMessage, 
    fetchMessage, 
    refreshChat
} from '../controllers/geminiController.js'

const router = express.Router()

router.get('/', fetchMessage)
router.post('/', createMessage)
router.delete('/refresh', refreshChat)

export default router