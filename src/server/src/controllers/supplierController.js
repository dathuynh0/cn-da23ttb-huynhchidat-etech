import Supplier from '../models/Supplier.js'

const createSupplier = async (req, res) => {
    try {
        const { name, email, phone, province, ward, detail } = req.body

        if (!name || !email || !phone || !province || !ward || !detail) {
            return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin' })
        }

        const existingSupplier = await Supplier.findOne({ name })
        if (existingSupplier) {
            return res.status(400).json({ message: 'Nhà cung cấp đã tồn tại' })
        }

        const supplier = await Supplier.create({
            name,
            email,
            phone,
            address: {
                province,
                ward,
                detail
            }
        })

        return res.status(201).json({ message: 'Tạo nhà cung cấp thành công', supplier })
    } catch (error) {
        console.error('Lỗi khi gọi hàm createSupplier ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const getSupplierAdmin = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1
        const limit = 20
        const skip = (page - 1) * limit

        const [suppliers, total] = await Promise.all([
            Supplier.find()
            .sort({ name: 1 })
            .limit(limit)
            .skip(skip),
            Supplier.countDocuments()
        ])

        return res.status(200).json({ suppliers, total: Math.ceil(total/limit) })
    } catch (error) {
        console.error('Lỗi khi gọi hàm createSupplier ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const getSupplierByUser = async (req, res) => {
    try {
        const suppliers = await Supplier.find({ status: 'active' })
        .sort({ name: 1 })

        return res.status(200).json({ suppliers })
    } catch (error) {
        console.error('Lỗi khi gọi hàm createSupplier ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

export {
    getSupplierAdmin,
    createSupplier,
    getSupplierByUser
}