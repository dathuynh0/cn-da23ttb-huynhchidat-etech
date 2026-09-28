import mongoose from "mongoose"

const categoriesSchema = new mongoose.Schema({
    parentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        index: true,
        default: null
    },
    name: {
        type: String,
        required: true,
        trim: true,
        unique: true
    },
    description: {
        type: String,
        default: ''
    },
    imageUrl: {
        type: String
    },
    slug: {
        type: String,
        unique: true,
        required: true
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

const Category = mongoose.model('Category', categoriesSchema)

export default Category