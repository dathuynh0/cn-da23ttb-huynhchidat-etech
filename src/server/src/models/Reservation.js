import mongoose from 'mongoose'

const reservationSchema = new mongoose.Schema(
    {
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

        // Shop dùng để theo dõi việc liên hệ khách
        status: {
            type: String,
            enum: ['pending', 'contacted', 'confirmed', 'cancelled'],
            default: 'pending',
        },
    },
    { 
        timestamps: true 
    }
)

// Trang admin thường lọc theo trạng thái và xếp đơn mới nhất lên đầu
reservationSchema.index({ status: 1, createdAt: -1 })

const Reservation = mongoose.model('Reservation', reservationSchema)

export default Reservation