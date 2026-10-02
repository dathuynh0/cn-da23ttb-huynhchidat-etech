import mongoose from "mongoose"

const addressSchema = new mongoose.Schema({
    province: {
        type: String
    },
    ward: {
        type: String
    },
    detail: {
        type: String
    }
},
{
    _id: false
})

const avatarSchema = new mongoose.Schema({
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

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        unique: true,
        trim: true,
        required: true
    },
    password: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        unique: true,
        trim: true,
        required: true
    },
    fullName: {
        type: String,
        trim: true,
        required: true
    },
    phone: {
        type: String,
        trim: true,
        minLength: 10,
        maxLength: 10
    },
    avatar: {
        type: avatarSchema,
        default: null
    },
    address: {
        type: addressSchema
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active'
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    }
}, 
{
    timestamps: true
})

const User = mongoose.model('User', userSchema)

export default User