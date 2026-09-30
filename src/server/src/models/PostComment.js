import mongoose from 'mongoose'

// postComments: id, postId, userId, content, likedBy[], dislikedBy[], status, createdAt 


const postCommentSchema = new mongoose.Schema({
    postId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Post',
        required: true
    },
    commentBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    content: {
        type: String,
        required: true,
        maxLength: 500,
        trim: true
    },
    likeBy: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        }
    ],
    dislikeBy: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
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


const PostComment = mongoose.model('PostComment', postCommentSchema)

export default PostComment