import express from 'express'
import { 
    getSlideHomePage 
} from '../controllers/slideController.js'

const router = express.Router()

router.get('/', getSlideHomePage)

export default router