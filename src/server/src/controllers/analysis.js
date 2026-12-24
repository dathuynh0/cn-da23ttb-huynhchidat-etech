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

const getRevenueLast6Month = async (req, res) => {
    try {
        const now = new Date()
        // Ngày đầu tiên của tháng cách đây 5 tháng (cộng tháng hiện tại là đủ 6 tháng)
        const startDate = new Date(now.getFullYear(), now.getMonth() - 5, 1)

        const result = await Order.aggregate([
            {
                $match: {
                    status: 'delivered',
                    createdAt: { $gte: startDate, $lte: now }
                }
            },
            {
                $group: {
                    _id: {
                        year: { $year: { date: '$createdAt' } },
                        month: { $month: { date: '$createdAt' } }
                    },
                    revenue: { $sum: '$finalPrice' },
                    totalOrders: { $sum: 1 }
                }
            }
        ])

        // Đảm bảo đủ 6 tháng, tháng không có đơn thì doanh thu = 0
        const data = []
        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
            const year = d.getFullYear()
            const month = d.getMonth() + 1

            const found = result.find(
                (item) => item._id.year === year && item._id.month === month
            )

            data.push({
                month: `${String(month).padStart(2, '0')}/${year}`,
                revenue: found ? found.revenue : 0,
                totalOrders: found ? found.totalOrders : 0
            })
        }

        return res.status(200).json({
            data
        })
    } catch (error) {
        console.error('Lỗi khi gọi hàm revenueLast6Month ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const getTop10CustomersByOrders = async (req, res) => {
    try {
        const topCustomers = await Order.aggregate([
            { $match: { status: 'delivered' } },
            { $group: { _id: '$userId', totalOrders: { $sum: 1 }, totalSpent: { $sum: '$finalPrice' } } },
            { $sort: { totalSpent: -1, totalOrders: -1 } },
            { $limit: 10 },
            { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user', pipeline: [{ $project: { name: 1, email: 1, fullName: 1 } }] } },
        ])

        return res.status(200).json({ topCustomers })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getTop10CustomersByOrders ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const getProductStock = async (req, res) => {
    try {
        
    } catch (error) {
        console.error('Lỗi khi gọi hàm getProductStock ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const getUnsoldProducts = async (req, res) => {
    try {
        const {
            page = 1,
            days = 1,       // sản phẩm phải được tạo cách đây ít nhất N ngày
            maxSold = 0, 
            search = '',
            categoryId,
            brandId,
        } = req.query

        const pageNum = parseInt(page) || 1
        const limitNum = 10
        const daysNum = Math.max(parseInt(days) || 30, 0)
        const maxSoldNum = Math.max(parseInt(maxSold) || 0, 0)

        const since = new Date(Date.now() - daysNum * 24 * 60 * 60 * 1000)

        const match = {
            soldCount: { $lte: maxSoldNum },
            createdAt: { $lte: since }, // loại sản phẩm mới đăng
        }
        if (search.trim()) {
            match.name = { $regex: escapeRegex(search.trim()), $options: 'i' }
        }
        // aggregate không tự ép kiểu ObjectId nên phải tự chuyển
        if (categoryId) match.categoryId = new mongoose.Types.ObjectId(categoryId)
        if (brandId) match.brandId = new mongoose.Types.ObjectId(brandId)

        const pipeline = [
            { $match: match },
            {
                $addFields: {
                    // Tổng tồn kho = cộng stock của tất cả màu trong tất cả phiên bản
                    totalStock: {
                        $reduce: {
                            input: '$variants',
                            initialValue: 0,
                            in: { $add: ['$$value', { $sum: '$$this.attributes.stock' }] },
                        },
                    },
                    // Giá trị hàng tồn theo giá bán hiện tại (ưu tiên salePrice nếu có)
                    stockValue: {
                        $reduce: {
                            input: '$variants',
                            initialValue: 0,
                            in: {
                                $add: [
                                    '$$value',
                                    {
                                        $multiply: [
                                            {
                                                $cond: [
                                                    { $gt: ['$$this.salePrice', 0] },
                                                    '$$this.salePrice',
                                                    '$$this.price',
                                                ],
                                            },
                                            { $sum: '$$this.attributes.stock' },
                                        ],
                                    },
                                ],
                            },
                        },
                    },
                },
            },
            { $match: { totalStock: { $gt: 0 } } }, // chỉ lấy hàng còn trong kho
            { $sort: { stockValue: -1, _id: 1 } },  // đọng nhiều vốn nhất lên đầu
            {
                $facet: {
                    data: [
                        { $skip: (pageNum - 1) * limitNum },
                        { $limit: limitNum },
                        {
                            $project: {
                                name: 1,
                                slug: 1,
                                image: 1,
                                categoryId: 1,
                                brandId: 1,
                                soldCount: 1,
                                countView: 1,
                                totalStock: 1,
                                stockValue: 1,
                                createdAt: 1,
                            },
                        },
                    ],
                    total: [{ $count: 'count' }],
                },
            },
        ]

        const [result] = await Product.aggregate(pipeline)
        const total = result.total[0]?.count || 0

        const data = await Product.populate(result.data, [
            { path: 'categoryId', select: 'name' },
            { path: 'brandId', select: 'name' },
        ])

        return res.status(200).json({
            data,
            totalPages: Math.ceil(total / limitNum),
        })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getUnsoldProducts ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

export {
    getAnalysis,
    getOrderStatus,
    getPendingOrders,
    getRecentOrders,
    getTopProducts,
    getLowStock,
    getRevenueLast6Month,
    getTop10CustomersByOrders,
    getProductStock,
    getUnsoldProducts
}