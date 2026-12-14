import Post from "../models/Post.js"
import {
    uploadImageFromBuffer,
    deleteImageFromCloudinary
} from '../middlewares/uploadMiddleware.js'
import toSlug from "../utils/toSlug.js"

const getAllPostUser = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1
        const tag = req.query.tag
        const limit = 20
        const skip = (page - 1) * limit

        const filter = {
            status: 'active'
        }

        if (tag) {
            filter.tags = tag
        }

        const [posts, total] = await Promise.all([
            Post.find(filter)
            .sort({ createdAt: -1 })
            .populate('authorId', 'avatar fullName')
            .limit(limit)
            .skip(skip),
            Post.countDocuments(filter)
        ])
        const totalPage = Math.ceil(total / limit)

        return res.status(200).json({ message:'Lấy danh sách post thành công', posts, totalPage })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getAllPost ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const getAllPost = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1
        const limit = 20
        const skip = (page - 1) * limit

        const [posts, total] = await Promise.all([
            Post.find()
            .sort({ createdAt: -1 })
            .populate('authorId', 'avatar fullName')
            .limit(limit)
            .skip(skip),
            Post.countDocuments()
        ])
        const totalPage = Math.ceil(total / limit)

        return res.status(200).json({ message:'Lấy danh sách post thành công', posts, totalPage })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getAllPost ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const getPostBySlug = async (req, res) => {
    try {
        const { slug } = req.params

        const post = await Post.findOne({ slug })
        .populate('authorId', 'avatar fullName')

        if (!post) {
            return res.status(404).json({ message: 'Không tìm thấy post' })
        }

        const related = await Post.find({ 
            _id: { $ne: post._id },
            status: 'active' 
        }).sort({ createdAt: -1 }).limit(6)

        return res.status(200).json({ post, related })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getPostBySlug ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const increaseCountView = async (req, res) => {
    try {
        const { postId } = req.body

        const post = await Post.findById(postId)

        if (!post) {
            return res.status(404).json({ message: 'Không tìm thấy post' })
        }

        post.viewCount += 1
        await post.save()

        return res.sendStatus(204)
    } catch (error) {
        console.error('Lỗi khi gọi hàm increaseCountView ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const likePost = async (req, res) => {
    try {
        const user = req.user
        const { postId } = req.params

        let post = await Post.findOne({ _id: postId, status: 'active' })
        .populate('authorId', 'avatar fullName')

        if (!post) {
            return res.status(404).json({ message: 'Không tìm thấy bài post' })
        }

        if (!post.likeBy.includes(user._id)) { // chưa like
            post.likeBy.push(user._id)
        } else { // đã like
            const likes = post.likeBy
            post.likeBy = likes.filter(id => id.toString() !== user._id.toString())
        }
        
        if (post.dislikeBy.includes(user._id)) { // có dislike
            const dislikes = post.dislikeBy
            post.dislikeBy = dislikes.filter(id => id.toString() !== user._id.toString())
        }

        await post.save()

        return res.status(200).json({ message: 'Like bài viết thành công', post })
    } catch (error) {
        console.error('Lỗi khi gọi hàm likePost ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const dislikePost = async (req, res) => {
    try {
        const user = req.user
        const { postId } = req.params

        let post = await Post.findOne({ _id: postId, status: 'active' })
        .populate('authorId', 'avatar fullName')

        if (!post) {
            return res.status(404).json({ message: 'Không tìm thấy bài post' })
        }

        if (!post.dislikeBy.includes(user._id)) { // chưa dislike
            post.dislikeBy.push(user._id)
        } else { // đã dislike
            const dislikes = post.dislikeBy
            post.dislikeBy = dislikes.filter(id => id.toString() !== user._id.toString())
        }
        
        if (post.likeBy.includes(user._id)) { // có like
            const likes = post.likeBy
            post.likeBy = likes.filter(id => id.toString() !== user._id.toString())
        }

        await post.save()

        return res.status(200).json({ message: 'Dislike bài viết thành công', post })
    } catch (error) {
        console.error('Lỗi khi gọi hàm disLikePost ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

// admin
const createPost = async (req, res) => {
    try {
        const { title, content, tags } = req.body
        const file = req.file

        if (!title || !content || !file) {
            return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin' })
        }

        const result = await uploadImageFromBuffer(file.buffer)
        const thumbnail = {
            url: result.secure_url,
            publicId: result.public_id
        }

        const arrayTags = tags.split(',').map(s => s.trim()).filter(Boolean)

        const post = await Post.create({
            authorId: req.user._id,
            title,
            content,
            thumbnail,
            tags: arrayTags,
            slug: toSlug(title)
        })

        return res.status(201).json({ message: 'Tạo bài viết thành công', post })
    } catch (error) {
        console.error('Lỗi khi gọi hàm createPost ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const togglePost = async (req, res) => {
    try {
        const { postId } = req.params

        const post = await Post.findById(postId)

        if (!post) {
            return res.status(404).json({ message: 'Không tìm thấy bài viết' })
        }

        post.status = post.status === 'active' ? 'hidden' : 'active'
        await post.save()

        return res.status(200).json({ message: 'Cập nhật trạng thái thành công', post })
    } catch (error) {
        console.error('Lỗi khi gọi hàm togglePost ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const updatePost = async (req, res) => {
    try {
        const { postId, title, content, status, tags } = req.body
        const file = req.file

        const post = await Post.findById(postId)

        if (!post) {
            return res.status(404).json({ message: 'Không tìm thấy bài viết' })
        }

        if (file) {
            await deleteImageFromCloudinary(post.thumbnail.publicId)
            const result = await uploadImageFromBuffer(file.buffer)
            post.thumbnail = {
                url: result.secure_url,
                publicId: result.public_id
            }
        }

        post.title = title
        post.content = content
        post.status = status
        post.tags = tags.split(',').map(s => s.trim()).filter(Boolean)
        await post.save()

        return res.status(200).json({ message: 'Cập nhật bài viết thành công', post })
    } catch (error) {
        console.error('Lỗi khi gọi hàm updatePost ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const deletePost = async (req, res) => {
    try {
        const postId = req.params.postId

        const post = await Post.findById(postId)

        if (!post) {
            return res.status(404).json({ message: 'Không tìm thấy bài viết' })
        }

        await deleteImageFromCloudinary(post.thumbnail.publicId)
        await post.deleteOne()

        return res.status(200).json({ message: 'Xóa bài viết thành công', post })
    } catch (error) {
        console.error('Lỗi khi gọi hàm deletePost ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

export {
    getAllPostUser,
    createPost,
    getAllPost,
    updatePost,
    getPostBySlug,
    increaseCountView,
    togglePost,
    deletePost,
    likePost,
    dislikePost
}