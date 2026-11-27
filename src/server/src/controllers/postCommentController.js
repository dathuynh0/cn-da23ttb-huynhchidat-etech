import Post from '../models/Post.js'
import PostComment from '../models/PostComment.js'

const getCommentOfPost = async (req, res) => {
    try {
        const { postId } = req.params

        const comments = await PostComment.find({ postId, status: 'active' })
            .sort({ createdAt: -1 })
            .populate('commentBy', '_id fullName avatar')

        return res.status(200).json({ message: 'Lấy danh sách comment thành công', comments })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getCommentOfPost ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const createComment = async (req, res) => {
    try {
        const { postId } = req.params
        const { content } = req.body
        const userId = req.user._id

        if (!content) {
            return res.status(400).json({ message: 'Vui lòng gửi đầy đủ thông tin' })
        }

        const post = await Post.findOne({ _id: postId, status: 'active' })
        if (!post) {
            return res.status(404).json({ message: 'Không tìm thấy tin tức' })
        }

        const comment = await PostComment.create({
            postId: post._id,
            commentBy: userId,
            content
        })

        await comment.populate('commentBy', '_id avatar fullName')

        return res.status(201).json({ message: 'Bình luận thành công', comment })
    } catch (error) {
        console.error('Lỗi khi gọi hàm createComment ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const editComment = async (req, res) => {
    try {
        const { commentId, content } = req.body

        const updateComment = await PostComment.findOneAndUpdate(
            { _id: commentId, commentBy: req.user._id },
            {
                content
            },
            { new: true }
        )

        if (!updateComment) {
            return res.status(404).json({ message: 'Cập nhật thất bại' })
        }

        return res.status(200).json({ message: 'Cập nhật thành công' })
    } catch (error) {
        console.error('Lỗi khi gọi hàm editComment ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const deleteCommentForMe = async (req, res) => {
    try {
        const { commentId } = req.params

        const comment = await PostComment.findById(commentId)

        if (!comment) {
            return res.status(404).json({ message: 'Không tìm thấy comment' })
        }

        if (comment.commentBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Bạn không có quyền xóa bình luận' })
        }

        await comment.deleteOne()

        return res.status(200).json({ message: 'Xóa bình luận thành công' })
    } catch (error) {
        console.error('Lỗi khi gọi hàm deleteComment ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const deleteComment = async (req, res) => {
    try {
        const { commentId } = req.params

        const comment = await PostComment.findById(commentId)

        if (!comment) {
            return res.status(404).json({ message: 'Không tìm thấy comment' })
        }

        await comment.deleteOne()

        return res.status(200).json({ message: 'Xóa bình luận thành công' })
    } catch (error) {
        console.error('Lỗi khi gọi hàm deleteComment ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

export {
    getCommentOfPost,
    createComment,
    editComment,
    deleteCommentForMe,
    deleteComment
}