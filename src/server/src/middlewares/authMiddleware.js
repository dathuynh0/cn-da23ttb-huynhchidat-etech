import User from '../models/User.js'
import jwt from 'jsonwebtoken'

const authorization = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization']
        const token = authHeader && authHeader.split(" ")[1]
        
        if (!token) {
            return res.status(401).json({ message: 'Không tìm thấy token' })
        }
        // decode toke
        jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, async (err, decoded) => {
            if (err) {
                return res.status(403).json({ message: 'Token không hợp lệ hoặc đã hết hạn' })
            }

            const user = await User.findById(decoded.userId).select('-password')

            if (!user) {
                return res.status(404).json({ message: 'Không tìm thấy người dùng' })
            }

            if (user.status !== 'active') {
                return res.status(403).json({ message: 'Tài khoản của bạn đang bị khóa' })
            }

            req.user = user

            next()
        })
    } catch (error) {
        console.error('Lỗi khi gọi middleware authorization ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const isAdmin = (req, res, next) => {
    try {
        const user = req.user

        if (!user || user.role !== 'admin') {
            return res.status(403).json({ message: 'Bạn không có quyền truy cập' })
        }

        next()
    } catch (error) {
        console.error('Lỗi khi gọi middleware isAdmin ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

export {
    authorization,
    isAdmin
}