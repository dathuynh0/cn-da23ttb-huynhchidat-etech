import Supplier from '../models/Supplier.js'
import ImportReceipt from '../models/ImportReceipt.js'
import Product from '../models/Product.js'
import crypto from 'crypto'

const createImportReceipt = async (req, res) => {
    try {
        const { supplierId, items, note } = req.body

        if (!supplierId || !items) {
            return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin' })
        }

        const supplier = await Supplier.findById(supplierId)
        if (!supplier) {
            return res.status(404).json({ message: 'Không tìm thấy nhà cung cấp' })
        }

        let total = 0
        for (const item of items) {
            const product = await Product.findById(item.productId)
            if (!product) {
                return res.status(404).json({ message: "Không tìm thấy sản phẩm" })
            }

            const sku = item.sku.trim().toUpperCase()
            const variant = product.variants.find(v => v.sku === sku)
            if (!variant) {
                return res.status(404).json({ message: `Không tìm thấy phiên bản ${sku}` })
            }

            const color = item.color.trim().toLowerCase()
            const attr = variant.attributes.find(a => a.color.trim().toLowerCase() === color)
            if (!attr) {
               return res.status(404).json({ message: `Phiên bản ${sku} không có màu ${item.color}` })
            }

            attr.stock += item.quantity
            if (variant.status === 'outOfStock') {
                variant.status = 'active'
            }

            await product.save()

            total += item.importPrice * item.quantity
        }

        const code = crypto.randomBytes(4).toString('hex').toUpperCase()

        const importReceipt = await ImportReceipt.create({
            code,
            supplierId,
            items,
            total,
            note
        })

        return res.status(201).json({ message: 'Tạo đơn nhập hàng thành công', importReceipt })
    } catch (error) {
        console.error('Lỗi khi gọi hàm createImportReceipt: ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const getImport = async (req, res) => {
    try {
        const page = Math.max(parseInt(req.query.page) || 1, 1)
        const limit = 20
        const skip = (page - 1) * limit

        const search = (req.query.search || '').trim()
        const filter = {}

        if (search) {
            // Escape ký tự đặc biệt của regex
            const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
            filter.code = { $regex: escaped, $options: 'i' }
        }

        const [importReceipts, total] = await Promise.all([
            ImportReceipt.find(filter)
                .populate('supplierId', '_id name')
                .sort({ createdAt: -1 })
                .limit(limit)
                .skip(skip),
            ImportReceipt.countDocuments(filter)
        ])

        return res.status(200).json({ importReceipts, total: Math.ceil(total / limit) })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getImport: ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

export {
    createImportReceipt,
    getImport
}