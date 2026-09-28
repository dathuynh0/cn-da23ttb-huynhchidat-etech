import mongoose from "mongoose"

const brandSchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true,
        required: true
    },
    description: {
        type: String
    },
    logoUrl: {
        type: String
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