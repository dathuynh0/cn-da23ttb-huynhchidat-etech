import Cart from '../models/Cart.js'
import Product from '../models/Product.js'
import Order from '../models/Order.js'
import Voucher from '../models/Voucher.js'
import crypto from 'crypto'
import {
    createPaymentUrl
} from './paymentController.js'

const getOrderByUser = async (req, res) => {
    try {
        const user = req.user
        const { status } = req.query

        const filter = {
            userId: user._id
        }

        if (status) {
            filter.status = status
        }

        const orders = await Order.find(filter)
        .sort({ createdAt: -1 })

        return res.status(200).json({ message: 'Lấy dữ liệu đơn hàng thành công', orders })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getOrderByUser ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const createOrder = async (req, res) => {
    try {
        const { userId, address, items, voucherId, paymentMethod, shippingFee = 0 } = req.body

        /* items = [
            {
                productId: '6abf6d25c6c915e3bf322dce',
		        sku: "IPHONE_13",
                quantity: 2
            }
        ]
        */
        const { fullName, phone, province, ward, detail } = address
        if (!fullName || !phone || !province || !ward || !detail) {
        return res.status(400).json({ message: 'Vui lòng nhập đầy đủ thông tin địa chỉ' });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ message: 'Đơn hàng phải có ít nhất 1 sản phẩm' });
        }

        if (!['cod', 'vnpay', 'qrcode'].includes(paymentMethod)) {
            return res.status(400).json({ message: 'Phương thức thanh toán không hợp lệ' });
        }

        let cart
        if (userId) {
            cart = await Cart.findOne({ userId })
        }

        const products = await Product.find({ _id: { $in: items.map(i => i.productId) } })

        const productItems = []

        for (const i of items) {
            const product = products.find(pro => pro._id.toString() === i.productId.toString()) // 1 sản phẩm
            
            if (!product) {
                return res.status(400).json({ message: 'Sản phẩm không còn bán' })
            }

            const variant = product.variants.find(v => v.sku === i.sku.toUpperCase())
            
            if (!variant) {
                return res.status(400).json({ message: `Phiên bản ${i.sku} không còn bán` })
            }

            const color = variant.attributes.find(a => a.color === i.color)
            if (!color) {
                return res.status(400).json({ message: `Sản phẩm không có màu ${i.color}` })
            }

            if (color.stock < i.quantity) {
                return res.status(400).json({ message: `Sản phẩm ${product.name} không đủ số lượng để bán` })
            }

            productItems.push({
                productId: product._id,
                sku: variant.sku,
                color: i.color,
                name: product.name,
                image: product.image.url,
                price: variant.salePrice > 0 ? variant.salePrice : variant.price,
                quantity: i.quantity
            })
        }

        const orderCode = `DH${crypto.randomBytes(4).toString('hex').toUpperCase()}`
        const totalPrice = productItems.reduce((sum, i) => sum + i.price * i.quantity, 0)
        let discount = 0
        let voucher = null

        if (voucherId) {
            voucher = await Voucher.findById(voucherId)

            if (!voucher) {
                return res.status(404).json({ message: 'Không thấy voucher' })
            }

            if (new Date(voucher.endDate) < Date.now() || voucher.minOrderValue > totalPrice) {
                return res.status(400).json({ message: 'Voucher hết hạn hoặc không đủ điều kiện áp mã' })
            }

            if (voucher.disCountType === 'percentage') {
                discount = (totalPrice * voucher.discountValue) / 100
            } else {
                discount = voucher.discountValue
            }

            voucher.remainingQuantity -= 1
            await voucher.save()
        }
        const finalPrice = totalPrice + shippingFee - discount

        if (paymentMethod === 'cod') {
            if (cart) {
                for (const p of productItems) {
                    cart.items.pull({
                        productId: p.productId,
                        sku: p.sku,
                        color: p.color,
                    })
                }
                await cart.save()
            }

            // trừ tồn kho
            for (const p of productItems) {
                const product = await Product.findById(p.productId)
                const variant = product?.variants.find(v => v.sku === p.sku)
                const color = variant?.attributes.find(a => a.color.toLowerCase() === p.color.toLowerCase())
                color.stock -= p.quantity

                await product.save()
            }

            const order = await Order.create({
                userId: userId ?? null,
                orderCode,
                shippingAddress: address,
                items: productItems,
                totalPrice,
                shippingFee,
                voucher: voucher ? {
                    voucherId,
                    code: voucher.code,
                    discount: discount
                } : null,
                finalPrice,
                paymentMethod,
                paymentStatus: 'pending'
            })

            return res.status(201).json({ message: 'Tạo đơn hàng thành công', order })
        } else if (paymentMethod === 'vnpay') {
            const order = await Order.create({
                userId: userId ?? null,
                orderCode,
                shippingAddress: address,
                items: productItems,
                totalPrice,
                shippingFee,
                voucher: voucher ? {
                    voucherId,
                    code: voucher.code,
                    discount: discount
                } : null,
                finalPrice,
                paymentMethod,
                paymentStatus: 'pending'
            })

            const paymentUrl = createPaymentUrl({
                orderCode: order.orderCode,
                amount: order.finalPrice
            })

            return res.status(201).json({ message: 'Chuyển sang cổng thanh toán', paymentUrl })
        } else if (paymentMethod === 'qrcode') {
            const order = await Order.create({
                userId: userId ?? null,
                orderCode,
                shippingAddress: address,
                items: productItems,
                totalPrice,
                shippingFee,
                voucher: voucher ? { voucherId, code: voucher.code, discount } : null,
                finalPrice,
                paymentMethod,
                paymentStatus: 'pending'
            })

            const { BANK_ID, BANK_ACCOUNT, BANK_NAME } = process.env
            const qrUrl = `https://img.vietqr.io/image/${BANK_ID}-${BANK_ACCOUNT}-compact2.png`
                + `?amount=${Math.round(order.finalPrice)}&addInfo=${`Thanh toan don hang ${order.orderCode}`}`
                + `&accountName=${encodeURIComponent(BANK_NAME)}`

            return res.status(201).json({
                message: 'Quét mã để thanh toán',
                orderId: order._id,
                orderCode: order.orderCode,
                amount: order.finalPrice,
                qrUrl
            })
        }
    } catch (error) {
        console.error('Lỗi khi gọi hàm createOrder ', error)
        return res.status(500).json({ message: 'Lỗi server' })   
    }
}

const getOrderStatus = async (req, res) => {
    try {
        const order = await Order.findById(req.params.orderId).select('paymentStatus')
        if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn hàng' })

        return res.status(200).json({ paymentStatus: order.paymentStatus })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getOrderStatus ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

// admin
const getOrder = async (req, res) => {
    try {
        const page = Math.max(parseInt(req.query.page) || 1, 1)
        const limit = 20
        const skip = (page - 1) * limit

        const search = (req.query.search || '').trim()
        const status = (req.query.status || '').trim()
        const filter = {}

        if (search) {
            // Escape ký tự đặc biệt của regex
            const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
            filter.code = { $regex: escaped, $options: 'i' }
        }

        if (status && status !== 'all') {
            filter.status = status
        }

        const [orders, total] = await Promise.all([
            Order.find(filter)
                .sort({ createdAt: -1 })
                .limit(limit)
                .skip(skip),
            Order.countDocuments(filter)
        ])

        return res.status(200).json({ orders, total: Math.ceil(total / limit) })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getOrder ', error)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const updateOrderStatus = async (req, res) => {
    try {
        const { orderId, status } = req.body

        if (!status || !orderId) {
            return res.status(400).json({ message: 'Trạng thái trống' })
        }

        const order = await Order.findById(orderId)

        if (!order) {
            return res.status(404).json({ message: 'Không tìm thấy đơn hàng' })
        }

        if (status === 'delivered') {
            for (const o of order.items) {
                const product = await Product.findById(o.productId)
                product.soldCount += o.quantity
                await product.save()
            }

            order.paymentStatus = 'paid'
        }
        
        if (status === 'canceled') {
            for (const o of order.items) {
                const product = await Product.findOne({
                    _id: o.productId,
                    variants: {
                        $elemMatch: {
                            sku: o.sku,
                            'attributes.color': o.color,
                        },
                    },
                })

                const variant = product.variants.find(
                    (v) => v.sku === o.sku
                )

                const attribute = variant.attributes.find(a => a.color.toLowerCase() === o.color.toLowerCase())

                attribute.stock += o.quantity

                product.markModified('variants')
                await product.save()
            }
        }
        order.status = status
        await order.save()

        return res.status(200).json({ message: 'Cập nhật trạng thái đơn hàng thành công', order })
    } catch (error) {
        console.error('Lỗi khi gọi hàm updateOrderStatus ', error)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const cancelOrder = async (req, res) => {
    try {
        const { orderId } = req.body

        const order = await Order.findById(orderId)

        if (order.status !== 'pending') {
            return res.status(400).json({ message: 'Đơn hàng đang được vận chuyển không thể hủy' })
        }

        for (const item of order.items) {
            const product = await Product.findById(item.productId)

            const variant = product.variants.find(v => v.sku === item.sku)
            const attribute = variant.attributes.find(a => a.color === item.color)
            attribute.stock += item.quantity
            product.save()
        }

        order.status = 'canceled'
        await order.save()

        return res.status(200).json({ message: 'Hủy đơn hàng thành công' })
    } catch (error) {
        console.error('Lỗi khi gọi hàm cancelOrder ', error)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const updatePaymentStatus = async (req, res) => {
    try {
        const { orderId, paymentStatus } = req.body

        const order = await Order.findById(orderId)

        if (!order) {
            return res.status(404).json({ message: 'Không tìm thấy đơn hàng' })
        }

        order.paymentStatus = paymentStatus
        await order.save()

        return res.status(200).json({ message: 'Cập nhật trạng thái đơn hàng thành công' })
    } catch (error) {
        console.error('Lỗi khi gọi hàm updatePaymentStatus ', error)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}


export {
    createOrder,
    getOrderByUser,
    cancelOrder,
    getOrderStatus,
    // admin
    getOrder,
    updateOrderStatus,
    updatePaymentStatus
}