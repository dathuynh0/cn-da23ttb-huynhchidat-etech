import {
    VNPay,
    ProductCode,
    VnpLocale
} from 'vnpay'
import Order from '../models/Order.js'
import Cart from '../models/Cart.js'
import Product from '../models/Product.js'
import { confirmReservationDeposit } from './reservationController.js'

const vnpay = new VNPay({
    tmnCode: process.env.VNP_TMN_CODE,
    secureSecret: process.env.VNP_HASH_SECRET,
    vnpayHost: 'https://sandbox.vnpayment.vn',
    testMode: true
})

const createPaymentUrl = ({ orderCode, amount }) => {
    return vnpay.buildPaymentUrl({
        vnp_Amount: amount,
        vnp_IpAddr: '127.0.0.1',
        vnp_TxnRef: orderCode,
        vnp_OrderInfo: `Than toan don hang ${orderCode}`,
        vnp_OrderType: ProductCode.Other,
        vnp_ReturnUrl: process.env.VNP_RETURN_URL,
        vnp_Locale: VnpLocale.VN
    })
}

export const VNPAY_MESSAGES = {
    '00': 'Giao dịch thành công',
    '07': 'Giao dịch bị nghi ngờ (gian lận/bất thường), đang chờ xác minh',
    '09': 'Thẻ/Tài khoản chưa đăng ký dịch vụ Internet Banking',
    '10': 'Xác thực thông tin thẻ/tài khoản sai quá 3 lần',
    '11': 'Đã hết hạn chờ thanh toán',
    '12': 'Thẻ/Tài khoản bị khóa',
    '13': 'Nhập sai mật khẩu xác thực giao dịch (OTP)',
    '24': 'Bạn đã hủy giao dịch',
    '51': 'Tài khoản không đủ số dư',
    '65': 'Tài khoản đã vượt hạn mức giao dịch trong ngày',
    '75': 'Ngân hàng thanh toán đang bảo trì',
    '79': 'Nhập sai mật khẩu thanh toán quá số lần quy định',
    '99': 'Lỗi không xác định'
}

const restoreStock = async (items) => {
    for (const i of items) {
        const product = await Product.findById(i.productId)
        if (!product) continue

        const variant = product.variants.find(v => v.sku === i.sku)
        if (!variant) continue

        const color = variant.attributes.find(
            a => a.color.toLowerCase() === i.color.toLowerCase()
        )
        if (color) color.stock += i.quantity

        await product.save()
    }
}

const processVnpayResult = async (query, isSuccess) => {
    const order = await Order.findOne({ orderCode: query.vnp_TxnRef })
    if (!order) return { result: 'ORDER_NOT_FOUND' }

    if (order.paymentStatus !== 'pending') {
        return { result: 'ALREADY_PROCESSED', paid: order.paymentStatus === 'paid' }
    }

    // query luôn là string -> so sánh với '00'
    if (isSuccess && query.vnp_ResponseCode === '00') {
        const updatedOrder = await Order.findOneAndUpdate(
            { _id: order._id, paymentStatus: 'pending' },
            { $set: { paymentStatus: 'paid', status: 'confirmed' } },
            { new: true }
        )
        if (!updatedOrder) return { result: 'ALREADY_PROCESSED' }

        await Cart.updateOne(
            { userId: order.userId },
            { $pull: { items: { sku: { $in: order.items.map(i => i.sku) } } } }
        )

        for (const item of order.items) {
            const product = await Product.findById(item.productId)
            const variant = product.variants.find(v => v.sku === item.sku)
            const color = variant.attributes.find(
                a => a.color.toLowerCase() === item.color.toLowerCase()
            )
            color.stock -= item.quantity
            product.soldCount += item.quantity
            await product.save()
        }

        return { result: 'PROCESSED', paid: true }
    }

    // thất bại -> hủy đơn
    const updated = await Order.findOneAndUpdate(
        { _id: order._id, paymentStatus: 'pending' },
        { $set: { paymentStatus: 'fail', status: 'canceled' } },
        { new: true }
    )
    if (updated) await restoreStock(updated.items)

    return { result: 'PROCESSED', paid: false }
}

const vnpayReturn = async (req, res) => {
    const clientUrl = process.env.CLIENT_URL

    try {
        const verify = vnpay.verifyReturnUrl(req.query)
        const { result, paid } = await processVnpayResult(req.query, verify.isVerified && verify.isSuccess)

        if (result === 'ORDER_NOT_FOUND') {
            return res.redirect(`${clientUrl}/payment-result?status=notfound`)
        }
        if (paid === false) {
            return res.redirect(`${clientUrl}/payment-result?status=failed`)
        }
        
        return res.redirect(`${clientUrl}/order-success`)
    } catch (error) {
        console.error('Lỗi trả về VNPay ', error.message)
        return res.redirect(`${clientUrl}/payment-result?status=error`)
    }
}


const sepayWebhook = async (req, res) => {
    try {
        const key = process.env.SEPAY_API_KEY
        if (!key || req.headers.authorization !== `Apikey ${key}`) {
            return res.status(401).json({ success: false })
        }

        const { content, transferAmount, transferType } = req.body
        if (transferType !== 'in') return res.json({ success: true })

        const depositCode = content?.toUpperCase().match(/DT[0-9A-F]{10}/)?.[0]
        if (depositCode) {
            await confirmReservationDeposit(req.body, depositCode)
            return res.json({ success: true })
        }

        // ĐƠN HÀNG: cập nhật model Order
        const orderCode = content?.toUpperCase().match(/DH[0-9A-F]{8}/)?.[0]
        if (!orderCode) return res.json({ success: true })

        // chỉ đổi 1 lần, webhook gửi lại cũng không trừ kho 2 lần
        const order = await Order.findOneAndUpdate(
            { orderCode, paymentMethod: 'qrcode', paymentStatus: 'pending', finalPrice: { $lte: transferAmount } },
            { paymentStatus: 'paid', status: 'confirmed' },
            { new: true }
        )
        if (!order) return res.json({ success: true })

        for (const p of order.items) {
            await Product.updateOne(
                { _id: p.productId },
                { $inc: { 'variants.$[v].attributes.$[a].stock': -p.quantity } },
                { arrayFilters: [{ 'v.sku': p.sku }, { 'a.color': p.color }] }
            )
            if (order.userId) {
                await Cart.updateOne(
                    { userId: order.userId },
                    { $pull: { items: { productId: p.productId, sku: p.sku, color: p.color } } }
                )
            }
        }

        return res.json({ success: true })
    } catch (error) {
        console.error('Lỗi webhook ', error)
        return res.status(500).json({ success: false })
    }
}

export {
    vnpay,
    createPaymentUrl,
    vnpayReturn,
    sepayWebhook
}