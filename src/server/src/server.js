import 'dotenv/config'
import express from 'express'
import connectionDB from './config/db.js'
import authRoute from './routes/authRoute.js'
import userRoute from './routes/userRoute.js'
import categoryRoute from './routes/categoryRoute.js'
import brandRoute from './routes/brandRoute.js'
import productRoute from './routes/productRoute.js'
import reviewProductRoute from './routes/productReviewRoute.js'
import cartRoute from './routes/cartRoute.js'
import orderRoute from './routes/orderRoute.js'
import voucherRoute from './routes/voucherRoute.js'
import paymentRoute from './routes/paymentRoute.js'
import postRoute from './routes/postRoute.js'
import postCommentRoute from './routes/postCommentRoute.js'
import favoriteRoute from './routes/favoriteRoute.js'
import supplierRoute from './routes/supplierRoute.js'
import slideRoute from './routes/slideRoute.js'
import adminRoute from './routes/adminRoute.js'
import chatRoute from './routes/chatRoute.js'
import reservationRoute from './routes/reservationRoute.js'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import { v2 as cloudinary } from 'cloudinary'
import { sepayWebhook } from './controllers/paymentController.js'

const app = express()
const PORT = process.env.PORT || 8080

app.use(express.json())
app.use(cookieParser())
app.post('/api/webhook/sepay', sepayWebhook)

// cors
app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true
}))

// config cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
})

app.use('/api/chats', chatRoute)

// api routes
app.use('/api/auth', authRoute)
app.use('/api/users', userRoute)
app.use('/api/categories', categoryRoute)
app.use('/api/brands', brandRoute)
app.use('/api/products', productRoute)
app.use('/api/reviews', reviewProductRoute)
app.use('/api/carts', cartRoute)
app.use('/api/orders', orderRoute)
app.use('/api/vouchers', voucherRoute)
app.use('/api/payment', paymentRoute)
app.use('/api/posts', postRoute)
app.use('/api/comments', postCommentRoute)
app.use('/api/favorites', favoriteRoute)
app.use('/api/suppliers', supplierRoute)
app.use('/api/slides', slideRoute)
app.use('/api/reservations', reservationRoute)


// admin routes
app.use('/api/admin', adminRoute)

connectionDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running in ${`http://localhost:8080`}`)
    })
})
