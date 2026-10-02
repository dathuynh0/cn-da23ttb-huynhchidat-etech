import User from "../models/User.js"
import bcrypt from 'bcrypt'
import {
    uploadImageFromBuffer
} from '../middlewares/uploadMiddleware.js'

const fetchMe = async (req, res) => {
    try {
        const user = req.user

        return res.status(200).json({ user })
    } catch (error) {
        console.error('Lỗi khi gọi hàm fetchMe ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const changePassword = async (req, res) => {
    try {
        const { password, newPassword } = req.body

        if (!password || !newPassword) {
            return res.status(400).json({ message: 'Mật khẩu và mật khẩu mới không được thiếu' })
        }

        const user = await User.findById(req.user._id)

        // kiểm tra mật khẩu
        const correctPassword = await bcrypt.compare(password, user.password)

        if (!correctPassword) {
            return res.status(401).json({ message: 'Mật khẩu hiện tại không đúng' })
        }

        const hashPassword = await bcrypt.hash(newPassword, 10)

        user.password = hashPassword
        await user.save()

        return res.status(200).json({ message: 'Đổi mật khẩu thành công' })
    } catch (error) {
        console.error('Lỗi khi gọi hàm changePassword: ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const uploadAvatar = async (req, res) => {
    try {
        const file = req.file
        const user = req.user

        if (!file) {
            return res.status(400).json({ message: 'Không có file được tải lên' })
        }

        const result = await uploadImageFromBuffer(file.buffer)

        user.avatar.url = result.secure_url
        user.avatar.publicId = result.public_id
        await user.save()

        if (!user.avatar.url) {
            return res.status(500).json({ message: 'Không thể cập nhật avatar' })
        }

        return res.status(200).json({ message: 'Cập nhật avatar thành công', avatarUrl: user.avatar.url })
    } catch (error) {
        console.error('Lỗi khi gọi hàm uploadAvatar: ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

export {
    fetchMe,
    changePassword,
    uploadAvatar
}