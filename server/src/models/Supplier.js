import mongoose from 'mongoose'

const addressSchema = new mongoose.Schema({
    province: {
        type: String,
        required: true,
        trim: true
    },
    ward: {
        type: String,
        required: true,
        trim: true
    },
    detail: {
        type: String,
        trim: true
    }
},
{
    _id: false
})

const supplierSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        unique: true
    },
    email: {
        type: String,
        trim: true
    },
    phone: {
        type: String,
        trim: true,
        minLength: 10,
        maxLength: 10
    },
    address: {
        type: addressSchema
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

const Supplier = mongoose.model('Supplier', supplierSchema)

export default Supplier