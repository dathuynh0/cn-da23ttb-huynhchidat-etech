import mongoose from 'mongoose'

// sessions: id, userId, refreshToken, expiresAt, createdAt, updatedAt

const sessionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    refreshToken: {
        type: String,
        required: true,
        trim: true
    },
    expiresAt: {
        type: Date,
        required: true
    }
},
{
    timestamps: true
})

// tự động xoá session khi hết hạn
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

const Session = mongoose.model('Session', sessionSchema)

export default Session