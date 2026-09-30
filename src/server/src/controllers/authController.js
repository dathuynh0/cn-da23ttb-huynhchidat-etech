import User from '../models/User.js'
import Session from '../models/Session.js'
import bcrypt from 'bcrypt'
import validator from 'validator'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'

const REFRESH_TOKEN_TTL = 14 * 24 * 60 * 60 * 1000

const register = async (req, res) => {
    try {
        const { username, password, email, fullName, phone } = req.body

        if (!username || !password || !email || !fullName || !phone) {
            return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin. Không được bỏ trống' })
        }

        const existingUser = await User.findOne({ username })
        if (existingUser) {
            return res.status(409).json({ message: 'Username đã tồn tại' })
        }

        if (!validator.isEmail(email)) {
            return res.status(400).json({ message: 'Email không hợp lệ' })
        }

        const existingEmail = await User.findOne({ email })
        if (existingEmail) {
            return res.status(409).json({ message: 'Email đã tồn tại' })
        }

        if (phone.length !== 10) {
            return res.status(400).json({ message: 'Số điện thoại không đủ ký tự' })
        }

        const hashPassword = await bcrypt.hash(password, 10)
        const user = await User.create({
            username,
            password: hashPassword,
            email,
            fullName,
            phone
        })

        return res.status(201).json({ message: 'Tạo tài khoản thành công', user })
    } catch (error) {
        console.error('Lỗi khi gọi hàm register: ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const login = async (req, res) => {
    try {
        const { username, password } = req.body

        if (!username || !password) {
            return res.status(400).json({ message: 'Username và password không được bỏ trống' })
        }

        const user = await User.findOne({ username })
        if (!user) {
            return res.status(401).json({ message: 'Username hoặc mật khẩu không chính xác' })
        }

        const comparePassword = await bcrypt.compare(password, user.password)
        if (!comparePassword) {
            return res.status(401).json({ message: 'Username hoặc mật khẩu không chính xác' })
        }

        // kiểm tra user có hợp lệ hay không
        if (user.status !== 'active') {
            return res.status(403).json({ message: 'Tài khoản của bạn đã bị khóa' })
        }

        // tạo accessToken
        const accessToken = jwt.sign(
            {
                userId: user._id
            },
            process.env.ACCESS_TOKEN_SECRET,
            {
                expiresIn: '1d'
            }
        )

        // tạo refreshToken
        const refreshToken = crypto.randomBytes(32).toString('hex')

        // lưu refreshToken vào cookie
        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: false,
            maxAge: REFRESH_TOKEN_TTL
        })

        // tạo session
        await Session.create({
            userId: user._id,
            refreshToken,
            expiresAt: Date.now() + REFRESH_TOKEN_TTL
        })

        return res.status(200).json({ message: 'Đăng nhập thành công', accessToken})
    } catch (error) {
        console.error('Lỗi khi gọi hàm login: ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const logout = async (req, res) => {
    try {
        const token = req.cookies.refreshToken

        if (token) {
            // xóa cookie
            res.clearCookie('refreshToken')

            // xóa session
            await Session.deleteOne({ refreshToken: token })
        }

        return res.status(200).json({ message: 'Đăng xuất thành công' })
    } catch (error) {
        console.error('Lỗi khi gọi hàm logout: ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const refresh = async (req, res) => {
    try {
        // lấy token
        const token = req.cookies.refreshToken

        if (!token) {
            return res.status(401).json({ message: 'Không tìm thấy token để làm mới phiên đăng nhập' })
        }

        const session = await Session.findOne({ refreshToken: token })
        if (!session) {
            return res.status(404).json({ message: 'Không tìm thấy session' })
        }

        if (new Date(session.expiresAt) < Date.now()) {
            return res.status(401).json({ message: 'Session của bạn đã hết hạn' })
        }

        // tạo accessToken mới
        const accessToken = jwt.sign(
            {
                userId: session.userId
            },
            process.env.ACCESS_TOKEN_SECRET,
            {
                expiresIn: '1d'
            }
        )

        return res.status(200).json({ accessToken })
    } catch (error) {
        console.error('Lỗi khi gọi hàm refresh: ', error.message)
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

export {
    register,
    login,
    logout,
    refresh,
    changePassword
}