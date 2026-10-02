import Product from '../models/Product.js'
import Category from '../models/Category.js'
import Brand from '../models/Brand.js'
import Supplier from '../models/Supplier.js'
import toSlug from '../utils/toSlug.js'
import {
    deleteImageFromCloudinary,
    uploadImageFromBuffer
} from '../middlewares/uploadMiddleware.js'


const PAGE_SIZE = 12
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const getProduct = async (req, res) => {
    try {
        const { category, search, minPrice, maxPrice, sortBy } = req.query
        const page = Number(req.query.page || 1)
        const skip = (page - 1) * PAGE_SIZE
        
        let query = {}

        if (category) {
            query.categoryId = category
        }

        if (search) {
            query.name = { $regex: escapeRegex(search.trim()), $options: 'i' }
        }

        if (minPrice || maxPrice) {
            query.variants = {}
            if (minPrice) {
                query.variants.price.$gte = Number(minPrice)
            }
            if (maxPrice) {
                query.variants.price.$lte = Number(maxPrice)
            }
        }
        
        const sortMap = {
            asc: { 'variants.price': 1, _id: 1 },
            desc: { 'variants.price': -1, _id: -1 }
        }
        const sort = sortMap[sortBy] || { createdAt: -1, _id: -1 }

        const [products, totalItems] = await Promise.all([
            Product.find(query)
            .sort(sort)
            .skip(skip)
            .limit(PAGE_SIZE)
            .lean(),
            Product.countDocuments(query)
        ])
        
        return res.status(200).json({ 
            message: 'Lấy dữ liệu sản phẩm thành công',
            products
         })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getProductByCategory ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const createProduct = async (req, res) => {
    const uploadedIds = []

    try {
        let { categoryId, brandId, supplierId, name, description, specifications, variants } = req.body
        const files = req.files

        if (!categoryId || !brandId || !supplierId || !name || !description || !specifications || !variants || !files) {
            return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin' })
        }

        const category = await Category.findById(categoryId)
        if (!category) {
            return res.status(404).json({ message: 'Không tìm thấy danh mục sản phẩm' })
        }

        const brand = await Brand.findById(brandId)
        if (!brand) {
            return res.status(404).json({ message: 'Không tìm thấy thương hiệu' })
        }

        const supplier = await Supplier.findById(supplierId)
        if (!supplier) {
            return res.status(404).json({ message: 'Không tìm thấy nhà cung cấp' })
        }

        const existingProduct = await Product.findOne({ name })
        if (existingProduct) {
            return res.status(400).json({ message: 'Sản phẩm đã tồn tại' })
        }

        variants = JSON.parse(variants)
        specifications = JSON.parse(specifications)

        const mainImg = files?.[0]
        const mainResult = await uploadImageFromBuffer(mainImg.buffer)
        const image = {
            url: mainResult.secure_url,
            publicId: mainResult.public_id
        }
        uploadedIds.push(mainResult.public_id)

        // hình ảnh con
        const images = []
        for (const file of files) {
            const result = await uploadImageFromBuffer(file.buffer)
            images.push({
                url: result.secure_url,
                publicId: result.public_id
            })
            uploadedIds.push(result.public_id)
        }

        const slug = toSlug(name)
        const product = await Product.create({
            categoryId,
            brandId,
            supplierId,
            name,
            description,
            image,
            images,
            specifications,
            variants,
            slug
        })

        return res.status(201).json({ message: 'Tạo sản phẩm thành công', product })
    } catch (error) {
        console.error('Lỗi khi gọi hàm createProduct ', error.message)
        await Promise.allSettled(uploadedIds.map(id => deleteImageFromCloudinary(id)))
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

export {
    getProduct,
    // admin
    createProduct
}