import Product from '../models/Product.js'
import Favorite from '../models/Favorite.js'

const addFavorite = async (req, res) => {
    try {
        const { productId, variantId } = req.body
        const userId = req.user._id

        if (!productId || !variantId) {
            return res.status(400).json({ message: 'Mã sản phẩm và mã phiên bản là bắt buộc' })
        }

        const product = await Product.findOne({ _id: productId, 'variants._id': variantId })
        if (!product) {
            return res.status(404).json({ message: 'Sản phẩm không tồn tại' })
        }

        const existing = await Favorite.findOne({ productId, variantId, userId })
        if (existing) {
            return res.status(409).json({ message: 'Bạn đã thêm sản phẩm này rồi' })
        }

        const favorite = await Favorite.create({ productId, variantId, userId })

        return res.status(201).json({ message: 'Thêm sản phẩm thành công', favorite })
    } catch (error) {
        // Lỗi trùng unique index khi có 2 request cùng lúc
        if (error.code === 11000) {
            return res.status(409).json({ message: 'Bạn đã thêm sản phẩm này rồi' })
        }
        console.error('Lỗi khi gọi hàm addFavorite: ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const getFavorite = async (req, res) => {
    try {
        const userId = req.user._id

        const favorites = await Favorite.find({ userId }).populate('productId')

        const format = favorites
            .filter(f => f.productId) // bỏ qua sản phẩm đã bị xóa
            .map(f => {
                const product = f.productId
                const variant = product.variants.find(v => v._id.toString() === f.variantId.toString())

                return {
                    _id: f._id,
                    productId: product._id,
                    variantId: f.variantId,
                    productName: product.name,
                    slug: product.slug,
                    image: product.image?.url,
                    category: product.category,
                    variant
                }
            })

        return res.status(200).json({ favorites: format })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getFavorite: ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const deleteFavorite = async (req, res) => {
    try {
        const { favoriteId } = req.params

        const deleted = await Favorite.findOneAndDelete({ _id: favoriteId, userId: req.user._id })

        if (!deleted) {
            return res.status(404).json({ message: 'Không tìm thấy sản phẩm yêu thích' })
        }

        return res.status(200).json({ message: 'Xóa sản phẩm yêu thích thành công' })
    } catch (error) {
        console.error('Lỗi khi gọi hàm deleteFavorite: ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

export {
    addFavorite,
    getFavorite,
    deleteFavorite
}