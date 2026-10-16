import express from 'express'
import { 
    getAllCategories,
    getCategories
} from '../controllers/categoryController.js'


const router = express.Router()

router.get('/', getCategories)

export default router