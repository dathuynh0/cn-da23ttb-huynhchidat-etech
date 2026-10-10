import express from 'express'
import {
    authorization
} from '../middlewares/authMiddleware.js'
import { 
    addFavorite, 
    deleteFavorite, 
    getFavorite
} from '../controllers/favoriteController.js'

const router = express.Router()

router.get('/', authorization, getFavorite)
router.post('/', authorization, addFavorite)
router.delete('/:favoriteId', authorization, deleteFavorite)

export default router