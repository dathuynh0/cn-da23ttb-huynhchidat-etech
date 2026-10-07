import Voucher from '../models/Voucher.js'

const createVoucher = async (req, res) => {
    try {
        const { code, name, description, disCountType, discountValue, minOrderValue, startDate, endDate, totalQuantity } = req.body

        if (!code || !name || !description || !disCountType || !discountValue || !minOrderValue || !startDate || !endDate || !totalQuantity) {
            return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin' })
        }

        const existingVoucher = await Voucher.findOne({ code })
        if (existingVoucher) {
            return res.status(400).json({ message: 'Voucher đã tồn tại' })
        }

        if (startDate > endDate) {
            return res.status(400).json({ message: 'Ngày bắt đầu không thể lớn hơn ngày kết thúc' })
        }

        if (totalQuantity < 1) {
            return res.status(400).json({ message: 'Tổng số voucher không được nhỏ hơn 1' })
        }

        const voucher = await Voucher.create({
            code,
            name,
            description,
            disCountType,
            discountValue,
            minOrderValue,
            startDate,
            endDate,
            totalQuantity,
            remainingQuantity: totalQuantity
        })

        return res.status(201).json({ message: 'Tạo voucher thành công', voucher })
    } catch (error) {
        console.error('Lỗi khi gọi hàm createVoucher ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const deleteVoucher = async (req, res) => {
    try {
        const { voucherId } = req.params

        const voucher = await Voucher.findById(voucherId)

        if (!voucher) {
            return res.status(404).json({ message: 'Không tìm thấy voucher cần xóa' })
        }

        await voucher.deleteOne()

        return res.status(200).json({ message: 'Xóa voucher thành công' })
    } catch (error) {
        console.error('Lỗi khi gọi hàm deleteVoucher ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

export {
    createVoucher,
    deleteVoucher
}