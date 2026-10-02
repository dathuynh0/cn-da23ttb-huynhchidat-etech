import mongoose from "mongoose"

// posts: id, title, slug, content, image, authorId, tags[], viewCount, status, createdAt, updatedAt 
const imageSchema = new mongoose.Schema({
    url: {
        type: String
    },
    publicId: {
        type: String
    }
},
{
    _id: false
})

const postSchema = new mongoose.Schema({
    authorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    title: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        index: true
    },
    content: {
        type: String,
        required: true
    },
    image: {
        type: imageSchema,
        required: true
    },
    viewCount: {
        type: Number,
        min: 0,
        default: 0
    },
    tags: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Tag',
            required: true
        }
    ],
    status: {
        type: String,
        enum: ['active', 'hidden'],
        default: 'active'
    }
},
{
    timestamps: true
})

postSchema.index({
    title: 'text'
})

const Post = mongoose.model('Post', postSchema)

export default Post