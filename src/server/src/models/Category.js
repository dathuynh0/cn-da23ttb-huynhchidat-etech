import mongoose from "mongoose"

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
    image: {
        type: imageSchema,
        default: null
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

// categoriesSchema.virtual('children', {
//   ref: 'Category',
//   localField: '_id',
//   foreignField: 'parentId',
// });

const Category = mongoose.model('Category', categoriesSchema)

export default Category