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
    getAllCategories, 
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
    addVariant,
    createProduct, 
    deleteProduct,
    deleteVariant,
    getAllProduct,
    getProductById,
    updateMainImage,
    updateMainVariant,
    addImage,
    updateStatusProduct,
    updateVariant,
    deleteImage,
    updateProduct,
    getProductByAdmin,
    getProductDetail
} from '../controllers/productController.js'
import { 
    createSupplier, 
    getSupplierAdmin
} from '../controllers/supplierController.js'
import { 
    createVoucher, 
    deleteVoucher,
    getAllVoucher,
    updateVoucher
} from '../controllers/voucherController.js'
import { 
    createPost, 
    deletePost, 
    getAllPost, 
    togglePost,
    updatePost
} from '../controllers/postController.js'
import { 
    deleteReview,
    toggleReview 
} from '../controllers/productReviewController.js'
import { 
    deleteComment 
} from '../controllers/postCommentController.js'
import { 
    getAnalysis, 
    getLowStock, 
    getOrderStatus,
    getPendingOrders,
    getRecentOrders,
    getRevenueLast6Month,
    getTop10CustomersByOrders,
    getTopProducts,
    getUnsoldProducts
} from '../controllers/analysis.js'
import {
    getOrder, 
    updateOrderStatus,
    updatePaymentStatus
} from '../controllers/orderController.js'
import { 
    createImportReceipt, 
    getImport
} from '../controllers/importReceiptController.js'
import { 
    blockUser, 
    getAllUser
} from '../controllers/userController.js'
import { createSlide, deleteSlide, getSlides, updateSlide, updateStatusSlide } from '../controllers/slideController.js'
import { confirmDeposit, getReservations, markRefunded, updateReservationStatus } from '../controllers/reservationController.js'

const router = express.Router()

// category routes
router.get('/categories/', authorization, isAdmin, getAllCategories)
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
router.get('/suppliers', authorization, isAdmin, getSupplierAdmin)
router.post('/suppliers', authorization, isAdmin, createSupplier)

// product routes
router.get('/products', authorization, isAdmin, getAllProduct)
router.get('/products/all', authorization, isAdmin, getProductByAdmin)
router.get('/products/:productId', authorization, isAdmin, getProductById)
router.post('/products', authorization, isAdmin, upload.array('images'), createProduct)
router.post('/products/variant', authorization, isAdmin, addVariant)
router.put('/products', authorization, isAdmin, updateProduct)
router.put('/products/variant', authorization, isAdmin, updateVariant)
router.patch('/products/main-variant', authorization, isAdmin, updateMainVariant)
router.patch('/products/main-image', authorization, isAdmin, updateMainImage)
router.patch('/products/:productId/image', authorization, isAdmin, upload.array('images'), addImage)
router.patch('/products/:productId/status', authorization, isAdmin, updateStatusProduct)
router.delete('/products/:productId', authorization, isAdmin, deleteProduct)
router.delete('/products/:productId/variant/:variantId', authorization, isAdmin, deleteVariant)
router.delete('/products/:productId/image/:publicId', authorization, isAdmin, deleteImage)

// productReview route
router.patch('/reviews/:reviewId/toggle', authorization, isAdmin, toggleReview)
router.delete('/reviews/:reviewId', authorization, isAdmin, deleteReview)

// voucher routes
router.get('/vouchers', authorization, isAdmin, getAllVoucher)
router.post('/vouchers/', authorization, isAdmin, createVoucher)
router.put('/vouchers', authorization, isAdmin, updateVoucher)
router.delete('/vouchers/:voucherId', authorization, isAdmin, deleteVoucher)

// post route
router.get('/posts', authorization, isAdmin, getAllPost)
router.post('/posts/', authorization, isAdmin, upload.single('thumbnail'), createPost)
router.put('/posts/', authorization, isAdmin, upload.single('thumbnail'), updatePost)
router.patch('/posts/:postId/toggle', authorization, isAdmin, togglePost)
router.delete('/posts/:postId', authorization, isAdmin, deletePost)

// comment route
router.delete('/comments/:commentId', authorization, isAdmin, deleteComment)

// order
router.get('/orders/', authorization, isAdmin, getOrder)
router.patch('/orders/status', authorization, isAdmin, updateOrderStatus)
router.patch('/orders/payment-status', authorization, isAdmin, updatePaymentStatus)

// analysis
router.get('/analysis', authorization, isAdmin, getAnalysis)
router.get('/analysis/order-status', authorization, isAdmin, getOrderStatus)
router.get('/analysis/pending', authorization, isAdmin, getPendingOrders)
router.get('/analysis/recent', authorization, isAdmin, getRecentOrders)
router.get('/analysis/top-product', authorization, isAdmin, getTopProducts)
router.get('/analysis/low-stock', authorization, isAdmin, getLowStock)
router.get('/analysis/revenue', authorization, isAdmin, getRevenueLast6Month)
router.get('/analysis/top-customers', authorization, isAdmin, getTop10CustomersByOrders)
router.get('/analysis/unsold', authorization, isAdmin, getUnsoldProducts)

// import receipt
router.get('/imports', authorization, isAdmin, getImport)
router.post('/imports', authorization, isAdmin, createImportReceipt)

// users
router.get('/users', authorization, isAdmin, getAllUser)
router.patch('/users/block', authorization, isAdmin, blockUser)

// slide
router.get('/slides', authorization, isAdmin, getSlides)
router.post('/slides', authorization, isAdmin, upload.single('image'), createSlide)
router.put('/slides', authorization, isAdmin, upload.single('image'), updateSlide)
router.patch('/slides/status', authorization, isAdmin, updateStatusSlide)
router.delete('/slides/:slideId', authorization, isAdmin, deleteSlide)

// reservation
router.get('/reservations', authorization, isAdmin, getReservations)
router.patch('/reservations/:reservationId', authorization, isAdmin, updateReservationStatus)
router.patch('/:reservationId/deposit', authorization, isAdmin, confirmDeposit)
router.patch('/:reservationId/refund', authorization, isAdmin, markRefunded)

export default router