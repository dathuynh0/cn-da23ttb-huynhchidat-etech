import mongoose from 'mongoose'

// orders: id, orderCode, userId, shippingAddress[schema], items[schema], subtotal, totalAmount, 
// paymentMethod, paymentStatus, status, createdAt, updatedAt

const shippingAddressSchema = new mongoose.Schema({
    fullName: {
        type: String,
        required: true,
        trim: true
    },
    phone: {
        type: String,
        required: true
    },
    province: {
        type: String,
        required: true
    },
    ward: {
        type: String,
        required: true
    },
    detail: {
        type: String,
        required: true
    }
},
{
    _id: false
})

const orderItemSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
    },
    sku: {
        type: String,
        required: true
    },
    color: {
        type: String,
        trim: true,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    image: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    }
})

const orderSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    orderCode: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        index: true
    },
    shippingAddress: {
        type: shippingAddressSchema
    },
    items: {
        type: [orderItemSchema],
        required: true
    },
    totalPrice: {
        type: Number,
        required: true,
    },
    shippingFee: {
        type: Number,
        default: 0
    },
    voucher: {
        voucherId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Voucher'
        },
        code: {
            type: String,
        },
        discount: {
            type: Number
        }
    },
    finalPrice: {
        type: Number,
        required: true,
        min: 0
    },
    paymentMethod: {
        type: String,
        enum: ['cod', 'vnpay', 'qrcode'],
        required: true
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'fail', 'refunded'],
        default: 'pending'
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'processing', 'shipping', 'delivered', 'canceled'],
        default: 'pending',
        index: true
    }
},
{
    timestamps: true
})

orderSchema.index({
    createdAt: -1, status: 1
})

const Order = mongoose.model('Order', orderSchema)

export default Order