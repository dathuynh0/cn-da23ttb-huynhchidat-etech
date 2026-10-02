import mongoose from "mongoose"

const logoSchema = new mongoose.Schema({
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

const brandSchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true,
        required: true
    },
    description: {
        type: String
    },
    logo: {
        type: logoSchema,
        default: null
    },
    slug: {
        type: String,
        required: true,
        trim: true,
        unique: true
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

const Brand = mongoose.model('Brand', brandSchema)

export default Brand