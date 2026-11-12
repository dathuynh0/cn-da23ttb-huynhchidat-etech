import Product from '../models/Product.js'
import ProductReview from '../models/ProductReview.js'

const createReview = async (req, res) => {
    try {
        const userId = req.user._id
        const { productId, rating, content } = req.body

        if (!productId || !rating || !content) {
            return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin' })
        }

        let product = await Product.findById(productId)
        if (!product) {
            return res.status(404).json({ message: 'Không tìm thấy sản phẩm' })
        }

        const productReview = await ProductReview.create({
            productId,
            reviewBy: userId,
            rating,
            content
        })

        await productReview.populate('reviewBy', 'fullName avatar')

        const reviews = await ProductReview.find({ productId, status: 'active' })
        let numberRating = 0 
        for (const review of reviews) {
            numberRating += review.rating
        }

        if (numberRating !== 0 || reviews.length > 0) {
            product.ratingCount += 1
            product.ratingAvg = parseFloat(numberRating / reviews.length)
            await product.save()
        }

        return res.status(201).json({ message: 'Đánh giá sản phẩm thành công', productReview })
    } catch (error) {
        console.error('Lỗi khi gọi hàm createReview ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const getReviewOfProduct = async (req, res) => {
    try {
        const { productId } = req.params

        const reviews = await ProductReview.find({ productId, status: 'active' })
        .sort({ createdAt: -1 })
        .populate('reviewBy', '_id avatar fullName')

        return res.status(200).json({ message: 'Lấy danh sách đánh giá thành công', reviews })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getReviewOfProduct ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const likeReview = async (req, res) => {
    try {
        const { reviewId } = req.params
        const userId = req.user._id

        let review = await ProductReview.findById(reviewId)
        .populate('reviewBy', 'avatar fullName')
        
        if (!review) {
            return res.status(404).json({ message: 'Không thấy bài đánh giá' })
        }

        if (!review.likeBy.includes(userId)) { // chưa like
            review.likeBy.push(userId)
        } else { // đã like
            const likes = review.likeBy
            review.likeBy = likes.filter(l => l.toString() !== userId.toString())
        }

        // nếu đã dislike
        if (review.dislikeBy.includes(userId)) {
            const dislikes = review.dislikeBy
            review.dislikeBy = dislikes.filter(l => l.toString() !== userId.toString())
        }

        await review.save()

        return res.status(200).json({ message: 'Thích đánh giá thành công', review })
    } catch (error) {
        console.error('Lỗi khi gọi hàm likeReview ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const dislikeReview = async (req, res) => {
    try {
        const { reviewId } = req.params
        const userId = req.user._id

        let review = await ProductReview.findById(reviewId)
        .populate('reviewBy', 'avatar fullName')

        if (!review) {
            return res.status(404).json({ message: 'Không thấy bài đánh giá' })
        }

        if (!review.dislikeBy.includes(userId)) { // chưa dislike
            review.dislikeBy.push(userId)
        } else { // đã dislike
            const dislikes = review.dislikeBy
            review.dislikeBy = dislikes.filter(l => l.toString() !== userId.toString())
        }

        // nếu đã like
        if (review.likeBy.includes(userId)) {
            const likes = review.likeBy
            review.likeBy = likes.filter(l => l.toString() !== userId.toString())
        }
        await review.save()

        return res.status(200).json({ message: 'Dislike đánh giá thành công', review })
    } catch (error) {
        console.error('Lỗi khi gọi hàm dislikeReview ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const deleteReviewMe = async (req, res) => {
    try {
        const { reviewId } = req.params

        const review = await ProductReview.findOne({ _id: reviewId, reviewBy: req.user._id })
        if (!review) {
            return res.status(404).json({ message: 'Không thấy bài đánh giá hoặc bạn không phải người đánh giá' })
        }

        let product = await Product.findById(review.productId)

        await review.deleteOne() // xóa review

        const reviews = await ProductReview.find({ productId: product._id, status: 'active' })
        let numberRating = 0 
        for (const review of reviews) {
            numberRating += review.rating
        }

        if (numberRating !== 0 || reviews.length > 0) {
            product.ratingCount -= 1
            product.ratingAvg = parseFloat(numberRating / reviews.length)
            await product.save()
        }

        return res.status(200).json({ message: 'Xóa đánh giá thành công', review })
    } catch (error) {
        console.error('Lỗi khi gọi hàm deleteReview ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

// admin
const toggleReview = async (req, res) => {
    try {
        const { reviewId } = req.params

        let review = await ProductReview.findById(reviewId)
        if (!review) {
            return res.status(404).json({ message: 'Không thấy bài đánh giá' })
        }

        review.status = review.status === 'active' ? 'hidden' : 'active'
        await review.save()

        let product = await Product.findById(review.productId)

        const reviews = await ProductReview.find({ productId: product._id, status: 'active' })
        let numberRating = 0 
        for (const review of reviews) {
            numberRating += review.rating
        }

        product.ratingCount = review.status === 'active' ? product.ratingCount += 1 : product.ratingCount -= 1
        if (numberRating !== 0 || reviews.length > 0) {
            product.ratingAvg = parseFloat(numberRating / reviews.length)
        } else {
            product.ratingAvg = 0
        }
        await product.save()
        

        return res.status(200).json({ message: 'Thay đổi trạng thái bài viết thành công', review })
    } catch (error) {
        console.error('Lỗi khi gọi hàm toggleReview ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const deleteReview = async (req, res) => {
    try {
        const { reviewId } = req.params

        const review = await ProductReview.findById(reviewId)

        let product = await Product.findById(review.productId)

        await review.deleteOne()

        const reviews = await ProductReview.find({ productId: product._id, status: 'active' })
        let numberRating = 0 
        for (const review of reviews) {
            numberRating += review.rating
        }

        if (numberRating !== 0 || reviews.length > 0) {
            product.ratingCount -= 1
            product.ratingAvg = parseFloat(numberRating / reviews.length)
            await product.save()
        }

        return res.status(200).json({ message: 'Xóa đánh giá thành công' })
    } catch (error) {
        console.error('Lỗi khi gọi hàm deleteReview ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}


export {
    createReview,
    getReviewOfProduct,
    likeReview,
    dislikeReview,
    deleteReviewMe,
    // admin
    toggleReview,
    deleteReview
}