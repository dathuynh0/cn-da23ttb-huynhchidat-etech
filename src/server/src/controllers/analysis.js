import mongoose from 'mongoose'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import User from '../models/User.js'


const getAnalysis = async (req, res) => {
    try {
        // sản phẩm, khách hàng, số đơn hàng, doanh thu
        const analysis = {
            '1_day': {
                count_products: 0,
                count_users: 0,
                count_orders: 0,
                revenue: 0
            },
            '7_day': {
                count_products: 0,
                count_users: 0,
                count_orders: 0,
                revenue: 0
            },
            '30_day': {
                count_products: 0,
                count_users: 0,
                count_orders: 0,
                revenue: 0
            },
            'all_time': {
                count_products: 0,
                count_users: 0,
                count_orders: 0,
                revenue: 0
            }
        }

        const orders = await Order.find({ status: 'delivered' })

        const count_product_all_time = await Product.countDocuments()
        const count_user_all_time = await User.countDocuments({ role: 'user' })
        const count_order_all_time = await Order.countDocuments()
        let revenue__all_time = 0
        orders?.map(o => revenue__all_time += o.finalPrice)

        analysis['all_time'] = {
            count_products: count_product_all_time,
            count_users: count_user_all_time,
            count_orders: count_order_all_time,
            revenue: revenue__all_time
        }

        // 1 ngày
        const date_1_day = new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
        const count_product_1_day = await Product.countDocuments({ createdAt: { $gte: date_1_day } })
        const count_user_1_day = await User.countDocuments({ role: 'user', createdAt: { $gte: date_1_day } })
        const count_order_1_day = await Order.countDocuments({ createdAt: { $gte: date_1_day } })
        let revenue_1_day = 0
        orders?.filter(o => o.createdAt >= date_1_day).map(o => revenue_1_day += o.finalPrice)

        analysis['1_day'] = {
            count_products: count_product_1_day,
            count_users: count_user_1_day,
            count_orders: count_order_1_day,
            revenue: revenue_1_day
        }

        // 7 ngày trước
        const date_7_day = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        const count_product_7_day = await Product.countDocuments({ createdAt: { $gte: date_7_day } })
        const count_user_7_day = await User.countDocuments({ role: 'user', createdAt: { $gte: date_7_day } })
        const count_order_7_day = await Order.countDocuments({ createdAt: { $gte: date_7_day } })
        let revenue_7_day = 0
        orders?.filter(o => o.createdAt >= date_7_day).map(o => revenue_7_day += o.finalPrice)

        analysis['7_day'] = {
            count_products: count_product_7_day,
            count_users: count_user_7_day,
            count_orders: count_order_7_day,
            revenue: revenue_7_day
        }

        // 30 ngày
        const date_30_day = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        const count_product_30_day = await Product.countDocuments({ createdAt: { $gte: date_30_day } })
        const count_user_30_day = await User.countDocuments({ role: 'user', createdAt: { $gte: date_30_day } })
        const count_order_30_day = await Order.countDocuments({ createdAt: { $gte: date_30_day } })
        let revenue_30_day = 0
        orders?.filter(o => o.createdAt >= date_30_day).map(o => revenue_30_day += o.finalPrice)

        analysis['30_day'] = {
            count_products: count_product_30_day,
            count_users: count_user_30_day,
            count_orders: count_order_30_day,
            revenue: revenue_30_day
        }

        return res.status(200).json({ analysis })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getAnalysis ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

// số đơn theo trạn thái vẽ biểu đồ tròn
const getOrderStatus = async (req, res) => {
    try {
        // ['pending', 'confirmed', 'processing', 'delivered', 'canceled']
        const [pending, confirmed, processing, delivered, canceled] = await Promise.all([
            Order.countDocuments({ status: 'pending' }),
            Order.countDocuments({ status: 'confirmed' }),
            Order.countDocuments({ status: 'processing' }),
            Order.countDocuments({ status: 'delivered' }),
            Order.countDocuments({ status: 'canceled' })
        ])

        const orderStatus = { pending, confirmed, processing, delivered, canceled }

        return res.status(200).json({ orderStatus })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getOrderStatus ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

// lấy đơn hàng đang cần xử lý (cũ nhất lên createdAt: 1)
const getPendingOrders = async (req, res) => {
    try {
        const pendingOrders = await Order.find({ status: 'pending' })
        .sort({ createdAt: 1 })
        .limit(10)
        .populate('userId', 'fullName avatar')

        return res.status(200).json({ pendingOrders })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getPendingOrders ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

// Đơn hàng gần nhất (10 đơn)
const getRecentOrders = async (req, res) => {
    try {
        const recentOrders = await Order.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('userId', 'name avatar')

        return res.status(200).json({ recentOrders })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getRecentOrders ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

// Top sản phẩm bán chạy top 10
const getTopProducts = async (req, res) => {
    try {
        const topProducts = {
            '1_day': [],
            '7_day': [],
            '30_day': [],
            'all_time': []
        }

        // tất cả thời gian
        const top_product_all_time = await Product.find()
            .sort({ soldCount: -1 })
            .limit(10)
            .select('name image soldCount')
            .lean()

        topProducts['all_time'] = top_product_all_time

        // 1 ngày
        const date_1_day = new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
        const top_product_1_day = await Order.aggregate([
            { $match: { status: 'delivered', createdAt: { $gte: date_1_day } } },
            { $unwind: '$items' },
            { $group: { _id: '$items.productId', soldCount: { $sum: '$items.quantity' } } },
            { $sort: { soldCount: -1 } },
            { $limit: 10 },
            { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
            { $unwind: '$product' },
            { $project: { name: '$product.name', image: '$product.image', soldCount: 1 } }
        ])

        topProducts['1_day'] = top_product_1_day

        // 7 ngày
        const date_7_day = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        const top_product_7_day = await Order.aggregate([
            { $match: { status: 'delivered', createdAt: { $gte: date_7_day } } },
            { $unwind: '$items' },
            { $group: { _id: '$items.productId', soldCount: { $sum: '$items.quantity' } } },
            { $sort: { soldCount: -1 } },
            { $limit: 10 },
            { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
            { $unwind: '$product' },
            { $project: { name: '$product.name', image: '$product.image', soldCount: 1 } }
        ])

        topProducts['7_day'] = top_product_7_day

        // 30 ngày
        const date_30_day = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        const top_product_30_day = await Order.aggregate([
            { $match: { status: 'delivered', createdAt: { $gte: date_30_day } } },
            { $unwind: '$items' },
            { $group: { _id: '$items.productId', soldCount: { $sum: '$items.quantity' } } },
            { $sort: { soldCount: -1 } },
            { $limit: 10 },
            { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
            { $unwind: '$product' },
            { $project: { name: '$product.name', image: '$product.image', soldCount: 1 } }
        ])

        topProducts['30_day'] = top_product_30_day

        return res.status(200).json({ topProducts })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getTopProducts ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

// Cảnh báo tồn kho hoặc hết hàng
const getLowStock = async (req, res) => {
    try {
        const threshold = Number(req.query.threshold) || 5

        const items = await Product.aggregate([
            { $unwind: '$variants' },
            // Bỏ qua phiên bản bạn chủ động ẩn (inactive)
            { $match: { 'variants.status': { $ne: 'inactive' } } },
            { $unwind: '$variants.attributes' },
            { $match: { 'variants.attributes.stock': { $lte: threshold } } },
            {
                $project: {
                    _id: 0,
                    productId: '$_id',
                    name: 1,
                    image: '$image',
                    variantId: '$variants._id',
                    sku: '$variants.sku',
                    storage: '$variants.storage',
                    ram: '$variants.ram',
                    color: '$variants.attributes.color',
                    quantity: '$variants.attributes.stock'
                }
            },
            { $sort: { quantity: 1, name: 1 } }
        ])

        const outOfStock = items.filter(v => v.quantity === 0)
        const lowStock = items.filter(v => v.quantity > 0)

        return res.status(200).json({ outOfStock, lowStock })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getLowStock ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

export {
    getAnalysis,
    getOrderStatus,
    getPendingOrders,
    getRecentOrders,
    getTopProducts,
    getLowStock
}