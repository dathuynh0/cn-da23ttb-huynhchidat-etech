import Cart from '../models/Cart.js'
import Product from '../models/Product.js'

const getProductFromCart = async (req, res) => {
    try {
        const user = req.user

        const carts = await Cart.findOne({ userId: user._id })
            .sort({ createdAt: -1 })
            .populate('items.productId', '_id name image slug variants')

        return res.status(200).json({ message: 'Lấy thông tin giỏ hàng thành công', carts })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getProductFromCart ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const addToCart = async (req, res) => {
    try {
        const user = req.user
        const { productId, sku, color, quantity } = req.body

        if (!productId || !sku || !color || !quantity) {
            return res.status(400).json({ message: 'Vui lòng gửi đầy đủ thông tin' })
        }

        const product = await Product.findById(productId)
        if (!product) {
            return res.status(404).json({ message: 'Không tìm thấy sản phẩm' })
        }

        const check = product.variants.find(pro => pro.sku === sku)
        
        if (!check) {
            return res.status(400).json({ message: 'Mã sản phẩm không đúng' })
        }

        const correctColor = check.attributes.find(a => a.color.toLowerCase() === color.toLowerCase())
        if (!correctColor) {
            return res.status(400).json({ message: 'Màu sản phẩm không tồn tại' })
        }

        let cart = await Cart.findOne({ userId: user._id })

        if (cart) {
            const hasAdd = cart.items.find(item => item.sku === sku && item.color.toLowerCase() === color.toLowerCase())

            if (hasAdd) {
                return res.status(400).json({ message: 'Sản sản đã có trong giỏ hàng' })
            }
            cart.items.push({
                productId,
                sku,
                color,
                quantity,
                price: check.salePrice || check.price
            })
            await cart.save()
        }
        else {
            cart = await Cart.create({
                userId: user._id,
                items: [{
                    productId,
                    sku,
                    color,
                    quantity,
                    price: check.salePrice || check.price
                }]
            })
        }

        await cart.populate('items.productId', '_id name image slug variants')
        return res.status(201).json({ message: 'Thêm sản phẩm vào giỏ hàng thành công', cart })
    } catch (error) {
        console.error('Lỗi khi gọi hàm addToCart ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const updateQuantityCart = async(req, res) => {
    try {
        const { sku, color, quantity } = req.body
        const user = req.user

        if (!sku || !quantity || quantity < 1) {
            return res.status(400).json({ message: 'Mã sản phẩm và số lượng không được bỏ trống hoặc nhỏ hơn 1' })
        }

        const product = await Product.findOne({
            variants: { $elemMatch: { sku } }
        })
        if (!product) {
            return res.status(400).json({ message: 'Sản phẩm không tồn tại hoặc ngừng bán' })
        }

        const updateCart = await Cart.findOneAndUpdate(
            {
                userId: user._id, 'items.sku': sku, 'items.color': color
            },
            {
                $set: { 'items.$.quantity': quantity }
            },
            {
                new: true
            }
        )
        if (!updateCart) {
            return res.status(404).json({ message: 'Sản phẩm không có trong giỏ hàng' })
        }
        
        return res.status(200).json({ message: 'Cập nhật số lượng trong giỏ hàng thành công' })
    } catch (error) {
        console.error('Lỗi khi gọi hàm updateQuantityCart ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const deleteProductFromCart = async (req, res) => {
    try {
        const { sku, color } = req.body
        const user = req.user

        if (!sku || !color) {
            return res.status(400).json({ message: 'Mã sản phẩm và màu không được trống' })
        }

        const cart = await Cart.findOne({ userId: user._id })
        if (!cart) {
            return res.status(404).json({ message: 'Bạn chưa có giỏ hàng' })
        }

        const isTarget = item =>
            item.sku === sku && item.color.toLowerCase() === color.toLowerCase()

        if (!cart.items.some(isTarget)) {
            return res.status(404).json({ message: 'Sản phẩm không tồn tại trong giỏ hàng' })
        }

        // giữ lại tất cả item KHÔNG phải item cần xóa
        cart.items = cart.items.filter(item => !isTarget(item))
        await cart.save()

        // để frontend vẫn có tên, ảnh, variants
        await cart.populate('items.productId', 'name slug image variants')

        return res.status(200).json({ message: 'Xóa sản phẩm khỏi giỏ hàng thành công', cart })
    } catch (error) {
        console.error('Lỗi khi gọi hàm deleteProductFromCart ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

export {
    addToCart,
    getProductFromCart,
    updateQuantityCart,
    deleteProductFromCart
}