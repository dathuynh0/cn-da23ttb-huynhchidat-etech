import mongoose from 'mongoose'
import Reservation from '../models/Reservation.js'

const STATUSES = Reservation.schema.path('status').enumValues
const PAYMENT_STATUSES = Reservation.schema.path('payment.status').enumValues
const MANUAL_METHODS = ['bank_transfer', 'cash']
const FINAL_STATUSES = ['completed', 'cancelled']

// Mức cọc cố định (VND), có thể đổi trong .env
const getDepositAmount = () => Number(process.env.DEPOSIT_AMOUNT) || 2000

const handleError = (res, error) => {
    if (error.name === 'ValidationError') {
        const message = Object.values(error.errors)[0].message
        return res.status(400).json({ success: false, message })
    }
    if (error.code === 11000) {
        return res.status(409).json({ success: false, message: 'Mã đơn hoặc mã giao dịch đã tồn tại' })
    }
    console.error(error)
    return res.status(500).json({ success: false, message: 'Lỗi máy chủ' })
}

const notFound = (res) =>
    res.status(404).json({ success: false, message: 'Không tìm thấy đơn đặt trước' })

// Cập nhật không khớp điều kiện: phân biệt "không tồn tại" và "không được phép"
const rejectUpdate = async (res, id, message) => {
    if (!(await Reservation.exists({ _id: id }))) return notFound(res)
    return res.status(409).json({ success: false, message })
}

// Khách gửi đăng ký
export const createReservation = async (req, res) => {
    try {
        // Chỉ lấy các trường của form, tiền và trạng thái do server quyết định
        const { fullName, phone, email, productName, storage, color, note } = req.body ?? {}

        const reservation = await Reservation.create({
            fullName, phone, email, productName, storage, color, note,
            user: req.user?._id ?? null,
            depositAmount: getDepositAmount(),
        })

        return res.status(201).json({
            success: true,
            message: 'Vui lòng đặt cọc để hoàn thành đặt hàng',
            data: { ...reservation.toObject(), paymentInfo: buildPaymentInfo(reservation) },
        })
    } catch (error) {
        return handleError(res, error)
    }
}

// Admin: danh sách, lọc theo trạng thái đơn / thanh toán, phân trang
export const getReservations = async (req, res) => {
    try {
        const page = Math.max(parseInt(req.query.page) || 1, 1)
        const limit = 20
        const { status, paymentStatus } = req.query
        const filter = {}
        if (STATUSES.includes(status)) filter.status = status
        if (PAYMENT_STATUSES.includes(paymentStatus)) filter['payment.status'] = paymentStatus

        const [reservations, total] = await Promise.all([
            Reservation.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),
            Reservation.countDocuments(filter),
        ])

        return res.json({ success: true, reservations, totalPages: Math.ceil(total / limit) })
    } catch (error) {
        return handleError(res, error)
    }
}

// Admin: cập nhật trạng thái đơn
export const updateReservationStatus = async (req, res) => {
    try {
        const { reservationId } = req.params
        const { status, cancelReason } = req.body ?? {}

        if (!mongoose.isValidObjectId(reservationId)) return notFound(res)
        if (!STATUSES.includes(status)) {
            return res.status(400).json({ success: false, message: 'Trạng thái không hợp lệ' })
        }

        const filter = { _id: reservationId, status: { $nin: FINAL_STATUSES } }
        const update = { status }
        const options = { new: true, runValidators: true }
        let reservation

        if (status === 'cancelled') {
            if (typeof cancelReason === 'string') update.cancelReason = cancelReason
            // Đơn đã cọc thì chuyển sang chờ hoàn tiền
            reservation =
                await Reservation.findOneAndUpdate(
                    { ...filter, 'payment.status': 'paid' },
                    { ...update, 'payment.status': 'refund_pending' },
                    options
                ) ??
                await Reservation.findOneAndUpdate(
                    { ...filter, 'payment.status': { $ne: 'paid' } },
                    update,
                    options
                )
        } else {
            // Chỉ xác nhận/hoàn tất khi đã cọc (đơn cũ không yêu cầu cọc được bỏ qua)
            if (['confirmed', 'completed'].includes(status)) {
                filter.$or = [{ 'payment.status': 'paid' }, { depositAmount: { $in: [0, null] } }]
            }
            reservation = await Reservation.findOneAndUpdate(filter, update, options)
        }

        if (!reservation) {
            return rejectUpdate(res, reservationId, 'Đơn chưa đặt cọc hoặc đã kết thúc')
        }
        return res.json({ success: true, reservation })
    } catch (error) {
        return handleError(res, error)
    }
}

// Admin: xác nhận đã nhận cọc bằng tiền mặt / chuyển khoản
export const confirmDeposit = async (req, res) => {
    try {
        const { reservationId } = req.params
        const { method, transactionId } = req.body ?? {}
        const txId = typeof transactionId === 'string' ? transactionId.trim() : ''

        if (!mongoose.isValidObjectId(reservationId)) return notFound(res)
        if (!MANUAL_METHODS.includes(method)) {
            return res.status(400).json({ success: false, message: 'Phương thức thanh toán không hợp lệ' })
        }
        if (method === 'bank_transfer' && !txId) {
            return res.status(400).json({ success: false, message: 'Vui lòng nhập mã giao dịch' })
        }

        const reservation = await Reservation.findOneAndUpdate(
            {
                _id: reservationId,
                status: { $nin: FINAL_STATUSES },
                depositAmount: { $gt: 0 },
                'payment.status': { $in: ['unpaid', 'failed'] },
            },
            {
                'payment.status': 'paid',
                'payment.method': method,
                'payment.paidAt': new Date(),
                ...(txId && { 'payment.transactionId': txId }),
            },
            { new: true, runValidators: true }
        )

        if (!reservation) {
            return rejectUpdate(res, reservationId, 'Đơn này không thể xác nhận cọc')
        }
        return res.json({ success: true, reservation })
    } catch (error) {
        return handleError(res, error)
    }
}

// Admin: đánh dấu đã hoàn cọc (sau khi đã chuyển tiền lại cho khách)
export const markRefunded = async (req, res) => {
    try {
        const { reservationId } = req.params
        if (!mongoose.isValidObjectId(reservationId)) return notFound(res)

        const reservation = await Reservation.findOneAndUpdate(
            { _id: reservationId, 'payment.status': 'refund_pending' },
            { 'payment.status': 'refunded', 'payment.refundedAt': new Date() },
            { new: true }
        )

        if (!reservation) {
            return rejectUpdate(res, reservationId, 'Đơn này không ở trạng thái chờ hoàn cọc')
        }
        return res.json({ success: true, reservation })
    } catch (error) {
        return handleError(res, error)
    }
}

// Admin: xóa đơn (giữ lại đơn đã phát sinh tiền để đối soát)
export const deleteReservation = async (req, res) => {
    try {
        const { reservationId } = req.params
        if (!mongoose.isValidObjectId(reservationId)) return notFound(res)

        const reservation = await Reservation.findOneAndDelete({
            _id: reservationId,
            'payment.status': { $nin: ['paid', 'refund_pending', 'refunded', 'forfeited'] },
        })

        if (!reservation) {
            return rejectUpdate(res, reservationId, 'Không thể xóa đơn đã phát sinh thanh toán')
        }
        return res.json({ success: true, message: 'Đã xóa đơn đặt trước' })
    } catch (error) {
        return handleError(res, error)
    }
}

// Cron job: hủy các đơn quá hạn mà chưa đặt cọc
export const cancelExpiredReservations = () =>
    Reservation.updateMany(
        {
            status: { $in: ['pending', 'contacted'] },
            'payment.status': { $in: ['unpaid', 'failed'] },
            depositAmount: { $gt: 0 },
            expiresAt: { $lt: new Date() },
        },
        { status: 'cancelled', cancelReason: 'Quá hạn đặt cọc' }
    )

export const buildPaymentInfo = (reservation) => {
    const { BANK_ID, BANK_ACCOUNT, BANK_NAME } = process.env
    const amount = reservation.depositAmount
    const content = reservation.code
    const query = new URLSearchParams({ amount: String(amount), addInfo: content, accountName: BANK_NAME })

    return {
        qrUrl: `https://img.vietqr.io/image/${BANK_ID}-${BANK_ACCOUNT}-compact2.png?${query}`,
        bank: BANK_ID,
        account: BANK_ACCOUNT,
        holder: BANK_NAME,
        amount,
        content,
    }
}

// Gọi từ sepayWebhook khi nội dung chuyển khoản có mã đặt trước (DT...)
export const confirmReservationDeposit = async ({ id, transferAmount }, code) => {
    const filter = {
        code,
        depositAmount: { $gt: 0, $lte: Number(transferAmount) },
        'payment.status': { $in: ['unpaid', 'failed'] },
    }
    const paid = {
        'payment.method': 'bank_transfer',
        'payment.transactionId': `SEPAY-${id}`,
        'payment.paidAt': new Date(),
    }

    // Điều kiện payment.status giúp webhook gửi lặp không xử lý hai lần
    const updated =
        await Reservation.findOneAndUpdate(
            { ...filter, status: { $ne: 'cancelled' } },
            { ...paid, 'payment.status': 'paid' }
        ) ??
        // Tiền về sau khi đơn đã hủy: chuyển sang chờ hoàn
        await Reservation.findOneAndUpdate(
            { ...filter, status: 'cancelled' },
            { ...paid, 'payment.status': 'refund_pending' }
        )

    if (!updated) console.warn('[SePay] Không cập nhật được đơn đặt trước, kiểm tra nếu chưa thanh toán', { id, code, transferAmount })
}

// Public: trang khách hỏi xem đã nhận cọc chưa (không trả thông tin cá nhân)
export const getPaymentStatus = async (req, res) => {
    try {
        const reservation = await Reservation.findOne({ code: String(req.params.code) })
            .select('status payment.status')
        if (!reservation) return res.status(404).json({ success: false })

        return res.json({ success: true, status: reservation.status, paymentStatus: reservation.payment.status })
    } catch (error) {
        console.error(error)
        return res.status(500).json({ success: false })
    }
}