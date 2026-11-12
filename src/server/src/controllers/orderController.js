import Cart from '../models/Cart.js'
import Product from '../models/Product.js'
import Order from '../models/Order.js'
import Voucher from '../models/Voucher.js'
import UserVoucher from '../models/UserVoucher.js'
import crypto from 'crypto'
import {
    createPaymentUrl
} from './paymentController.js'

const getOrderByUser = async (req, res) => {
    try {
        const user = req.user

        const orders = await Order.find({ userId: user._id })

        return res.status(200).json({ message: 'Lấy dữ liệu đơn hàng thành công', orders })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getOrderByUser ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const createOrder = async (req, res) => {
    try {
        const user = req.user
        const { address, items, voucherId, paymentMethod, shippingFee = 0 } = req.body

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

        if (!['cod', 'vnpay'].includes(paymentMethod)) {
            return res.status(400).json({ message: 'Phương thức thanh toán không hợp lệ' });
        }

        let cart = await Cart.findOne({ userId: user._id })

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({ message: 'Giỏ hàng trống' })
        }

        for (const i of items) {
            if (i.quantity < 1) {
                return res.status(400).json({ message: 'Số lượng không hợp lệ' })
            }
            // sản phẩm phải đang nằm trong giỏ của chính user
            const inCart = cart.items.some(c => c.productId.toString() === i.productId.toString() && c.sku === i.sku)

            if (!inCart) {
                return res.status(400).json({ message: `Sản phẩm ${i.sku} không có trong giỏ hàng` })
            }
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

        const orderCode = crypto.randomBytes(4).toString('hex').toUpperCase()
        const totalPrice = productItems.reduce((sum, i) => sum + i.price * i.quantity, 0)
        let discount = 0
        let voucher = null

        if (voucherId) {
            voucher = await Voucher.findById(voucherId)

            if (!voucher) {
                return res.status(404).json({ message: 'Không thấy voucher' })
            }

            const userVoucher = await UserVoucher.findOne({ userId: user._id, voucherId })
            if (!userVoucher) {
                return res.status(400).json({ message: 'Bạn chưa thua thập voucher' })
            }

            if (new Date(voucher.endDate) < Date.now() || voucher.minOrderValue > totalPrice) {
                return res.status(400).json({ message: 'Voucher hết hạn hoặc không đủ điều kiện áp mã' })
            }

            if (voucher.disCountType === 'percentage') {
                discount = (totalPrice * voucher.discountValue) / 100
            } else {
                discount = voucher.discountValue
            }
        }
        const finalPrice = totalPrice + shippingFee - discount


        if (paymentMethod === 'cod') {
            // xóa giỏ hàng
            cart.items.pull({ sku: productItems.sku });
        
            await cart.save()
            // trừ tồn kho
            for (const p of productItems) {
                const product = await Product.findById(p.productId)
                const variant = product?.variants.find(v => v.sku === p.sku)
                const color = variant?.attributes.find(a => a.color.toLowerCase() === p.color.toLowerCase())
                color.stock -= p.quantity

                await product.save()
            }

            const order = await Order.create({
                userId: user._id,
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
                userId: user._id,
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
        }
    } catch (error) {
        console.error('Lỗi khi gọi hàm createOrder ', error)
        return res.status(500).json({ message: 'Lỗi server' })   
    }
}

// admin
const getOrder = async (req, res) => {
    try {
        const page = parseInt(req.query.page)
        const limit = 20
        const skip = (page - 1) * limit
        const [orders, total] = await Promise.all([
            Order.find()
            .limit(limit)
            .skip(skip)
            .sort({ createdAt: -1 }),
            Order.countDocuments()
        ])

        return res.status(200).json({ orders, total: Math.ceil(total/limit) })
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
                const product = await Product.findOne(o.productId)
                product.soldCount += o.quantity
                await product.save()
            }
        }
        
        if (status === 'canceled') {
            
        }
        order.status = status
        await order.save()

        return res.status(200).json({ message: 'Cập nhật trạng thái đơn hàng thành công', order })
    } catch (error) {
        console.error('Lỗi khi gọi hàm updateOrderStatus ', error)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const deleteOrder = async (req, res) => {
    try {
        const { orderId } = req.params

        const order = await Order.findById(orderId)

        await order.deleteOne()

        return res.status(200).json({ message: 'Xóa đơn hàng thành công', order })
    } catch (error) {
        console.error('Lỗi khi gọi hàm deleteOrder ', error)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

export {
    createOrder,
    getOrderByUser,
    // admin
    getOrder,
    updateOrderStatus,
    deleteOrder
}