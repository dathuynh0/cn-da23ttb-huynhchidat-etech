import crypto from 'node:crypto'
import mongoose from 'mongoose'

const reservationSchema = new mongoose.Schema(
    {
        // Mã ngắn gửi sang cổng thanh toán / ghi trong nội dung chuyển khoản
        code: {
            type: String,
            default: () => 'DT' + crypto.randomBytes(5).toString('hex').toUpperCase(),
        },
        // Để trống nếu khách chưa đăng nhập
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

        fullName: {
            type: String,
            required: [true, 'Vui lòng nhập họ và tên'],
            trim: true,
            maxlength: 100,
        },
        phone: {
            type: String,
            required: [true, 'Vui lòng nhập số điện thoại'],
            trim: true,
            match: [/^0\d{9}$/, 'Số điện thoại không hợp lệ'],
        },
        email: {
            type: String,
            required: [true, 'Vui lòng nhập email'],
            trim: true,
            lowercase: true,
            match: [/^\S+@\S+\.\S+$/, 'Email không hợp lệ'],
        },
        productName: {
            type: String,
            required: [true, 'Vui lòng nhập tên điện thoại cần đặt'],
            trim: true,
            maxlength: 200,
        },
        storage: { type: String, trim: true, maxlength: 50, default: '' },
        color: { type: String, trim: true, maxlength: 50, default: '' },
        note: { type: String, trim: true, maxlength: 500, default: '' },

        // Tiền (VND). Chỉ server được gán, không lấy từ req.body
        depositAmount: {
            type: Number,
            min: 0,
            default: 0,
            validate: {
                validator: Number.isInteger,
                message: 'Tiền cọc phải là số nguyên',
            },
        },

        payment: {
            status: {
                type: String,
                enum: ['unpaid', 'paid', 'failed', 'refund_pending', 'refunded', 'forfeited'],
                default: 'unpaid',
            },
            method: { type: String, enum: ['vnpay', 'momo', 'bank_transfer', 'cash'] },
            transactionId: { type: String, trim: true }, // mã giao dịch từ cổng thanh toán
            paidAt: Date,
            refundedAt: Date,
        },

        // Quá hạn mà chưa cọc thì hủy (dùng cron job)
        expiresAt: {
            type: Date,
            default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
        },

        // Tiến độ xử lý đơn
        status: {
            type: String,
            enum: ['pending', 'contacted', 'confirmed', 'completed', 'cancelled'],
            default: 'pending',
        },
        cancelReason: { type: String, trim: true, maxlength: 500 },
    },
    {
        timestamps: true,
    }
)

reservationSchema.index({ status: 1, createdAt: -1 })
reservationSchema.index({ 'payment.status': 1, expiresAt: 1 })
reservationSchema.index({ user: 1, createdAt: -1 })
// sparse/partial: dữ liệu cũ chưa có các trường này vẫn không bị trùng
reservationSchema.index({ code: 1 }, { unique: true, sparse: true })
reservationSchema.index(
    { 'payment.method': 1, 'payment.transactionId': 1 },
    { unique: true, partialFilterExpression: { 'payment.transactionId': { $type: 'string' } } }
)

const Reservation = mongoose.model('Reservation', reservationSchema)

export default Reservation