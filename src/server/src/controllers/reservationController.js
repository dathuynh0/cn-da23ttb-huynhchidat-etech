import mongoose from 'mongoose'
import Reservation from '../models/Reservation.js'

const STATUSES = Reservation.schema.path('status').enumValues

const handleError = (res, error) => {
    if (error.name === 'ValidationError') {
        const message = Object.values(error.errors)[0].message
        return res.status(400).json({ success: false, message })
    }
    console.error(error)
    return res.status(500).json({ success: false, message: 'Lỗi máy chủ' })
}

const notFound = (res) =>
    res.status(404).json({ success: false, message: 'Không tìm thấy đơn đặt trước' })

// Khách gửi đăng ký
export const createReservation = async (req, res) => {
    try {
        // Chỉ lấy các trường của form, không cho khách tự đặt status
        const { fullName, phone, email, productName, storage, color, note } = req.body ?? {}

        const reservation = await Reservation.create({
            fullName, phone, email, productName, storage, color, note,
        })

        return res.status(201).json({
            success: true,
            message: 'Đăng ký đặt trước thành công',
            data: reservation,
        })
    } catch (error) {
        return handleError(res, error)
    }
}

// Admin: danh sách, lọc theo trạng thái, phân trang
export const getReservations = async (req, res) => {
    try {
        const page = Math.max(parseInt(req.query.page) || 1, 1)
        const limit = 20
        const filter = STATUSES.includes(req.query.status) ? { status: req.query.status } : {}

        const [reservations, total] = await Promise.all([
            Reservation.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),
            Reservation.countDocuments(filter),
        ])

        return res.json({
            success: true,
            reservations,
            totalPages: Math.ceil(total / limit)
        })
    } catch (error) {
        return handleError(res, error)
    }
}

// Admin: cập nhật trạng thái
export const updateReservationStatus = async (req, res) => {
    try {
        const { reservationId } = req.params
        const { status } = req.body ?? {}

        if (!mongoose.isValidObjectId(reservationId)) return notFound(res)
        if (!STATUSES.includes(status)) {
            return res.status(400).json({ success: false, message: 'Trạng thái không hợp lệ' })
        }

        const reservation = await Reservation.findByIdAndUpdate(
            reservationId,
            { status },
            { new: true, runValidators: true }
        )
        if (!reservation) return notFound(res)

        return res.json({ success: true, reservation })
    } catch (error) {
        return handleError(res, error)
    }
}

// Admin: xóa đơn
export const deleteReservation = async (req, res) => {
    try {
        const { reservationId } = req.params
        if (!mongoose.isValidObjectId(reservationId)) return notFound(res)

        const reservation = await Reservation.findByIdAndDelete(reservationId)
        if (!reservation) return notFound(res)

        return res.json({ success: true, message: 'Đã xóa đơn đặt trước' })
    } catch (error) {
        return handleError(res, error)
    }
}