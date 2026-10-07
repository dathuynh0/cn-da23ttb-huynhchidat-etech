import mongoose from 'mongoose'

// products: id, name, slug, description, specifications[schema], image, imageList[], variants[schema], 
// categoryId, brandId, supplierId, countView, soldCount, ratingAvg, ratingCount, hot, status, 
// createdAt, updatedAt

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

// Thong so ky thuat
const specificationSchema = new mongoose.Schema({
    group: {
        type: String,
        required: true,
        trim: true
    },
    attributes: [
        {
            key: {
                type: String,
                required: true,
                trim: true
            },
            value: {
                type: String,
                required: true
            }
        }
    ]
}, 
{
    _id: false
})

// Cac phien ban
const variantSchema = new mongoose.Schema({
    sku: {
        type: String,
        required: true,
        trim: true,
        uppercase: true
    },
    color: {
        type: String,
        required: true
    },
    storage: {
        type: String,
    },
    ram: {
        type: String,
    },
    price: {
        type: Number,
        required: true,
        min: 0,
    },
    salePrice: {
        type: Number,
        default: 0
    },
    quantity: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },
    isActive: {
        type: Boolean,
        default: true
    },
    main: {
        type: Boolean,
        default: false
    }
})

const productSchema = new mongoose.Schema({
    categoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: true,
        index: true
    },
    brandId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Brand',
        required: true,
        index: true
    },
    supplierId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Supplier',
        required: true,
        index: true
    },
    name: {
        type: String,
        trim: true,
        required: true,
        unique: true
    },
    description: {
        type: String,
        trim: true,
        default: ''
    },
    slug: {
        type: String,
        unique: true,
        required: true,
        lowercase: true,
        trim: true
    },
    image: {
        type: imageSchema,
        required: true
    },
    images: {
        type: [imageSchema],
        default: []
    },
    specifications: {
        type: [specificationSchema],
        default: []
    },
    variants: {
        type: [variantSchema],
        default: []
    },
    countView: {
        type: Number,
        min: 0,
        default: 0
    },
    soldCount: {
        type: Number,
        min: 0,
        default: 0
    },
    ratingCount: {
        type: Number,
        min: 0,
        default: 0
    },
    ratingAvg: {
        type: Number,
        min: 0,
        max: 5,
        default: 0
    },
    hot: {
        type: Boolean,
        default: false
    },
    status: {
        type: String,
        enum: ['active', 'inactive', 'outOfStock'],
        default: 'active'
    }
},
{
    timestamps: true
})

productSchema.index({
    categoryId: 1, createdAt: -1
})

productSchema.index({ createdAt: -1 })

productSchema.index({
    name: 'text' // Hỗ trợ full-text search
})

productSchema.index({ 'variants.sku': 1 }, { unique: true });

const Product = mongoose.model('Product', productSchema)

export default Product