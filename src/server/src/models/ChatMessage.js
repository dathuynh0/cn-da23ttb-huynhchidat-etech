import mongoose from 'mongoose'

const chatMessageSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    sessionId: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true,
        trim: true
    },
    sender: {
        type: String,
        enum: ['user', 'bot'],
        required: true
    },
    products: [{
        _id: false,
        slug: String,
        name: String,
        image: String,
        sku: String,
        variantLabel: String,
        price: Number,
        salePrice: Number,
    }],
    requestUrl: { 
        type: String, 
        default: null 
    }
},
{
    timestamps: true
})

chatMessageSchema.index({ sessionId: 1, createdAt: -1 })

const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema)

export default ChatMessage