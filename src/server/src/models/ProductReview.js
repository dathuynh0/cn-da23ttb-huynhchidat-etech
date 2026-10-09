import mongoose from 'mongoose'

// productReviews: id, productId, userId, rating, content, likedBy[], dislikedBy[], status, createdAt


const productReviewSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
        index: true
    },
    reviewBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    rating: {
        type: Number,
        required: true,
        min: 0,
        max: 5
    },
    content: {
        type: String,
        required: true,
        trim: true
    },
    likeBy: {
        type: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
            }
        ],
        default: []
    },
    dislikeBy: {
        type: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'User',
            }
        ],
        default: []
    },    
    status: {
        type: String,
        enum: ['active', 'hidden'],
        default: 'active'
    }
}, 
{
    timestamps: true
})

const ProductReview = mongoose.model('ProductReview', productReviewSchema)

export default ProductReview