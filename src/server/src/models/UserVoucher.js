import mongoose from 'mongoose'

const userVoucherSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    voucherId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Voucher',
        required: true
    },
    status: {
        type: String,
        enum: ['saved', 'used'],
        default: 'saved'
    },
    useAt: {
        type: Date
    },
    orderId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order',
        default: null
    }
})

userVoucherSchema.index({ userId: 1, voucherId: 1 }, { unique: true })

const UserVoucher = mongoose.model('UserVoucher', userVoucherSchema)

export default UserVoucher