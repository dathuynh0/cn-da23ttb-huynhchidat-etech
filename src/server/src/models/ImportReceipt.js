import mongoose from "mongoose"

const importItemSchema = new mongoose.Schema({
    productId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Product', 
        required: true 
    },
    sku: { 
        type: String, 
        required: true 
    },
     color: {
        type: String,
        required: true,
        trim: true
    },
    productName: { 
        type: String, 
        required: true 
    },
    quantity: { 
        type: Number, 
        required: true, 
        min: 1 
    },
    importPrice: { 
        type: Number, 
        required: true, 
        min: 0 
    }
}, 
{ 
    _id: false 
})

const importReceiptSchema = new mongoose.Schema({
    code: {  // PN-20261022-0001
        type: String, 
        required: true, 
        unique: true 
    },
    supplierId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Supplier', 
        required: true 
    },
    items: {
        type: [importItemSchema],
        default: []
    },
    total: { 
        type: Number, 
        default: 0 
    },
    note: { 
        type: String 
    }
}, 
{ 
    timestamps: true 
})

const ImportReceipt = mongoose.model('ImportReceipt', importReceiptSchema)

export default ImportReceipt