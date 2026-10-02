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
        
        let query = {
            status: 'active'
        }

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
            products,
            totalPage: Math.ceil(totalItems / PAGE_SIZE)
         })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getProductByCategory ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const getProductDetail = async (req, res) => {
    try {
        const { slug } = req.params

        const product = await Product.findOne({ slug })
            .populate('brandId', '_id name')
            .populate('supplierId', '_id name address')
        
        if (!product) {
            return res.status(404).json({ message: 'Không tìm thấy sản phẩm' })
        }

        return res.status(200).json({ message: 'Lấy chi tiết sản phẩm thành công', product })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getProductDetail ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const getProductByHomePage = async (req, res) => {
    try {
        
    } catch (error) {
        console.error('Lỗi khi gọi hàm getProductByHomePage ', error.message)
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

const countViewProduct = async (req, res) => {
    try {
        const { productId } = req.body

        const product = await Product.findById(productId)

        if (!product) {
            return res.status(400).json({ message: 'Không tìm thấy sản phẩm' })
        }

        product.countView += 1
        await product.save()

        return res.sendStatus(204)
    } catch (error) {
        console.error('Lỗi khi gọi hàm countViewProduct ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const updateProduct = async (req, res) => {
    const uploadedIds = []
    try {
        const { productId } = req.params
        const { name, description, categoryId, supplierId, brandId, specifications, variants, imagesDelete } = req.body
        const files = req.files

        const product = await Product.findById(productId)
        if (!product) {
            return res.status(404).json({ message: 'Không tìm thấy sản phẩm' })
        }

        if (imagesDelete) {
            const idsToDelete = typeof imagesDelete === 'string' ? JSON.parse(imagesDelete) : imagesDelete
            for (const publicId of idsToDelete) {
                await deleteImageFromCloudinary(publicId)
            }

            product.images = product.images.filter(image => !imagesDelete.includes(image.publicId))
        }

        if (files.length > 0) {
            for (const file of files) {
                const result = await uploadImageFromBuffer(file.buffer)
                uploadedIds.push(result.public_id)
                product.images.push({
                    url: result.secure_url,
                    publicId: result.public_id
                })
            }
        }

        product.categoryId = categoryId || product.categoryId
        product.brandId = brandId || product.brandId
        product.supplierId = supplierId || product.supplierId
        product.name = name || product.name
        product.description = description || product.description
        product.specifications = JSON.parse(specifications) || product.specifications
        product.variants = JSON.parse(variants) || product.variants
        product.slug = toSlug(name) || product.slug

        await product.save()

        return res.status(200).json({ message: 'Cập nhật thông tin sản phẩm thành công', product })
    } catch (error) {
        console.error('Lỗi khi gọi hàm updateProduct ', error.message)
        await Promise.allSettled(uploadedIds.map(id => deleteImageFromCloudinary(id)))
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const updateMainImage = async (req, res) => {
    try {
        const { productId } = req.params
        const file = req.file

        const product = await Product.findById(productId)

        if (!product) {
            return res.status(404).json({ message: 'Không tìm thấy sản phẩm cần cập nhật'})
        }

        if (file) {
            await deleteImageFromCloudinary(product.image.publicId)
            const result = await uploadImageFromBuffer(file.buffer)
            product.image = {
                url: result.secure_url,
                publicId: result.public_id
            }
        }

        await product.save()

        return res.status(200).json({ message: 'Cập nhật ảnh đại diện cho sản phẩm thành công', imageUrl: product.image.url })
    } catch (error) {
        console.error('Lỗi khi gọi hàm updateMainImage ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const updateStatusProduct = async (req, res) => {
    try {
        const { productId } = req.params
        const { status } = req.body

        const statusProduct = [
            'active',
            'inactive',
            'outOfStock'
        ]
        if (!status) {
            return res.status(400).json({ message: 'Status không đươc bỏ trống' })
        }

        if (!statusProduct.includes(status)) {
            return res.status(400).json({ message: 'Trạng thái cần cập nhật không đúng' })
        }

        const product = await Product.findById(productId)

        if (!product) {
            return res.status(404).json({ message: 'Không tìm thấy sản phẩm cần cập nhật' })
        }

        product.status = active
        await product.save()

        return res.status(200).json({ message: 'Cập nhật trạng thái thành công', product })
    } catch (error) {
        console.error('Lỗi khi gọi hàm updateStatusProduct ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const deleteProduct = async (req, res) => {
    try {
        const { productId } = req.params

        const product = await Product.findById(productId)

        if (!product) {
            return res.status(400).json({ message: 'Không tìm thấy sản phẩm' })
        }

        await deleteImageFromCloudinary(product.image.publicId)
        for (const image of product.images) {
            await deleteImageFromCloudinary(image.publicId)
        }

        await product.deleteOne()

        return res.status(200).json({ message: 'Xóa sản phẩm thành công' })
    } catch (error) {
        console.error('Lỗi khi gọi hàm deleteProduct ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

export {
    getProduct,
    getProductDetail,
    getProductByHomePage,
    countViewProduct,
    // admin
    createProduct,
    updateProduct,
    updateMainImage,
    updateStatusProduct,
    deleteProduct
}