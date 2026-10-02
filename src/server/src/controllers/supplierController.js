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

export {
    createSupplier
}