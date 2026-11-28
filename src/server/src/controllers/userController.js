import User from "../models/User.js"
import Voucher from '../models/Voucher.js'
import UserVoucher from "../models/UserVoucher.js"
import bcrypt from 'bcrypt'
import {
    deleteImageFromCloudinary,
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
        const { currentPassword, newPassword } = req.body

        const user = await User.findById(req.user._id)

        // kiểm tra mật khẩu
        const correctPassword = await bcrypt.compare(currentPassword, user.password)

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
        const userId = req.user._id

        if (!file) {
            return res.status(400).json({ message: 'Không có file được tải lên' })
        }

        const user = await User.findById(userId)

        const result = await uploadImageFromBuffer(file.buffer)

        if (!result.secure_url) {
            return res.status(500).json({ message: 'Không thể cập nhật avatar' })
        }
        // xóa ảnh cũ
        if (user.avatar) {
            await deleteImageFromCloudinary(user.avatar.publicId)
        }

        user.avatar = {
            url: result.secure_url,
            publicId: result.public_id,
        }
        await user.save()

        return res.status(200).json({ message: 'Cập nhật avatar thành công', avatarUrl: user.avatar.url })
    } catch (error) {
        console.error('Lỗi khi gọi hàm uploadAvatar: ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const addVoucher = async (req, res) => {
    try {
        const { voucherId } = req.body
        const user = req.user

        const voucher = await Voucher.findById(voucherId)
        if (!voucher) {
            return res.status(404).json({ message: 'Không tìm thấy voucher bạn cần thêm' })
        }

        const existingVoucher = await UserVoucher.findOne({ userId: user._id, voucherId })
        if (existingVoucher) {
            return res.status(400).json({ message: 'Bạn đã thêm voucher này rồi' })
        }

        if (new Date(voucher.endDate) < Date.now()) {
            return res.status(400).json({ message: 'Voucher đã hết hạn' })
        }

        if (voucher.remainingQuantity === 0) {
            return res.status(400).json({ message: 'Voucher hết số lượng' })
        }

        const userVoucher = await UserVoucher.create({
            userId: user._id,
            voucherId,
        })

        voucher.totalQuantity -= 1
        await voucher.save()

        return res.status(200).json({ message: 'Bạn đã thêm voucher thành công', userVoucher })
    } catch (error) {
        console.error('Lỗi khi gọi hàm addVoucher: ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const updateProfile = async (req, res) => {
    try {
        const user = req.user
        const { fullName, phone, address } = req.body

        if (!fullName || !phone || !address.province || !address.ward || !address.detail) {
            return res.status(400).json({ message: 'Vui lòng gửi đầy đủ thông tin' })
        }

        user.fullName = fullName
        user.phone = phone
        user.address = address
        await user.save()

        return res.status(200).json({ message: 'Cập nhật thông tin thành công', user })
    } catch (error) {
        console.error('Lỗi khi gọi hàm updateProfile: ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

//admin
const getAllUser = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1
        const skip = (page - 1) * 20
        const name = req.query.name

        let query = {
            role: 'user'
        }

        if (name) {
            const escaped = name.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
            query.fullName = { $regex: escaped, $options: 'i' }
        }

        const [users, count] = await Promise.all([
            User.find(query)
                .select('-password')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(20),
            User.countDocuments(query)
        ])

        return res.status(200).json({
            users,
            total: Math.ceil(count/20)
        })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getAllUser: ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const blockUser = async (req, res) => {
    try {
        const { userId } = req.body

        const user = await User.findById(userId)

        if (user.status === 'inactive') {
            return res.status(400).json({ message: 'Người dùng đã bị khóa' })
        }

        user.status = 'inactive'
        await user.save()

        return res.status(200).json({ message: 'Khóa đăng nhập thành công', user })
    } catch (error) {
        console.error('Lỗi khi gọi hàm blockUser: ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

export {
    addVoucher,
    fetchMe,
    changePassword,
    uploadAvatar,
    updateProfile,
    // admin
    getAllUser,
    blockUser
}