import mongoose from 'mongoose'

// carts: id, userId, items[schema], updatedAt

const cartItemSchema = new mongoose.Schema({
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
    },
    quantity: {
        type: Number,
        required: true,
        min: 1,
        default: 1
    },
    price: {
        type: Number,
        required: true
    }
},
{
    _id: false,
    timestamps: true
})

const cartSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        unique: true,
        default: null
    },
    items: {
        type: [cartItemSchema],
        default: []
    }
})

const Cart = mongoose.model('Cart', cartSchema)


export default Cart