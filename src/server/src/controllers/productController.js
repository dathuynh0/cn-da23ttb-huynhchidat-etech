import Product from '../models/Product.js'
import Category from '../models/Category.js'
import Brand from '../models/Brand.js'
import Supplier from '../models/Supplier.js'
import Post from '../models/Post.js'
import toSlug from '../utils/toSlug.js'
import {
    deleteImageFromCloudinary,
    uploadImageFromBuffer
} from '../middlewares/uploadMiddleware.js'


const PAGE_SIZE = 12
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const IN_STOCK = {
    variants: {
        $elemMatch: { status: 'active', 'attributes.stock': { $gt: 0 } }
    }
}

const toNumber = (value) => {
    if (value === undefined || value === null || value === '') return null
    const n = Number(value)
    return Number.isFinite(n) ? n : null
}

const toList = (value) =>
    value ? String(value).split(',').map(v => v.trim()).filter(Boolean) : []

const getProduct = async (req, res) => {
    try {
        const { slug, search } = req.query
        const page = Math.max(Number(req.query.page) || 1, 1)
        const skip = (page - 1) * PAGE_SIZE

        const brandNames = toList(req.query.brand)
        const rams = toList(req.query.ram)
        const storages = toList(req.query.storage)
        const min = toNumber(req.query.minPrice ?? req.query.min)
        const max = toNumber(req.query.maxPrice ?? req.query.max)

        // Mọi điều kiện về phiên bản phải nằm chung một $elemMatch
        const variantCondition = {
            status: 'active',
            'attributes.stock': { $gt: 0 }
        }

        if (rams.length) variantCondition.ram = { $in: rams }
        if (storages.length) variantCondition.storage = { $in: storages }

        if (min !== null || max !== null) {
            variantCondition.price = {}
            if (min !== null) variantCondition.price.$gte = min
            if (max !== null) variantCondition.price.$lte = max
        }

        const query = { variants: { $elemMatch: variantCondition } }

        if (slug) {
            const category = await Category.findOne({ slug })
            if (!category) {
                return res.status(404).json({ message: 'Không tìm thấy danh mục' })
            }

            const children = await Category.find({ parentId: category._id }).select('_id')
            query.categoryId = { $in: [category._id, ...children.map(c => c._id)] }
        }

        if (brandNames.length) {
            const brands = await Brand.find({ name: { $in: brandNames } }).select('_id')
            query.brandId = { $in: brands.map(b => b._id) }
        }

        if (search) {
            query.name = { $regex: escapeRegex(search.trim()), $options: 'i' }
        }

        const [products, totalItems] = await Promise.all([
            Product.find(query)
                .sort({ createdAt: -1 })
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
        console.error('Lỗi khi gọi hàm getProduct ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const getProductDetail = async (req, res) => {
    try {
        const { slug } = req.params

        const product = await Product.findOne({ slug })
        .populate('categoryId', 'name slug')
        .populate('brandId', '_id name')
        .lean()

        if (!product) {
            return res.status(404).json({ message: 'Không tìm thấy sản phẩm' })
        }

        product.variants = product.variants
        .map(variant => ({
            ...variant,
            attributes: variant.attributes.filter(a => a.stock > 0),
        }))
        .filter(variant => variant.attributes.length > 0)

        const related = await Product.find({ 
            categoryId: product.categoryId, 
            _id: { $ne: product._id }, 
            'variants.attributes': {
                $elemMatch: {
                stock: { $gt: 0 }
            }}
        })
        .sort({ createdAt: -1 })
        .limit(20)

        return res.status(200).json({ message: 'Lấy chi tiết sản phẩm thành công', product, related })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getProductDetail ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const getCategoryIds = async (slug) => {
    const cat = await Category.findOne({ slug }).lean()
    if (!cat) return []

    const ids = await Category.find({ $or: [{ _id: cat._id }, { parentId: cat._id }] }).distinct('_id')

    return ids
}

const getProductsByCategorySlug = async (slug) => {
    const ids = await getCategoryIds(slug)
    if (!ids.length) return []

    const products = await Product.find({
        categoryId: { $in: ids },
        ...IN_STOCK
    })
        .select('name slug image ratingAvg categoryId variants')
        .populate('categoryId', 'name')
        .sort({ createdAt: -1 })
        .lean()

    return products.map(toCard)
}

const toCard = (product) => {
    const available = product.variants.filter(
        v => v.status === 'active' && v.attributes?.some(a => a.stock > 0)
    )
    const variant = available.find(v => v.main) || available[0]
    return { ...product, variants: [variant] }
}

const findCards = async (filter, sort = {}) => {
    const products = await Product.find({ ...filter, ...IN_STOCK })
        .select('name slug image ratingAvg categoryId variants')
        .populate('categoryId', 'name')
        .sort(sort)
        .limit(20)
        .lean()

    return products.map(toCard)
}

const getProductByHomePage = async (req, res) => {
    try {
        const [bestsellers, news, hots, phones, laptops, accessories, posts] = await Promise.all([
            findCards({}, { soldCount: -1 }),      // bán chạy
            findCards({}, { createdAt: -1 }),      // mới
            findCards({ hot: true }),              // hot
            getProductsByCategorySlug('dien-thoai'),
            getProductsByCategorySlug('laptop'),
            getProductsByCategorySlug('phu-kien'),
            Post.find({ status: 'active' }).sort({ createdAt: -1 }).limit(5)
        ])

        return res.status(200).json({ bestsellers, news, hots, phones, laptops, accessories, posts })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getProductByHomePage ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

// admin
const getAllProduct = async (req, res) => {
    try {
        const page = Math.max(parseInt(req.query.page) || 1, 1)
        const limit = 20
        const skip = (page - 1) * limit

        const search = (req.query.search || '').trim()
        const filter = {}

        if (search) {
            // Escape ký tự đặc biệt của regex để tránh lỗi/injection
            const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
            filter.name = { $regex: escaped, $options: 'i' }
        }

        const [products, total] = await Promise.all([
            Product.find(filter)
                .sort({ createdAt: -1 })
                .limit(limit)
                .skip(skip),
            Product.countDocuments(filter)
        ])

        return res.status(200).json({ products, total: Math.ceil(total / limit) })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getAllProduct ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const getProductByAdmin = async (req, res) => {
    try {
        const products = await Product.find()

        return res.status(200).json({ products })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getProductByAdmin ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const getProductById = async (req, res) => {
    try {
        const { productId } = req.params

        const product = await Product.findById(productId)

        if (!product) {
            return res.status(404).json({ message: 'Không tìm thấy sản phẩm' })
        }

        return res.status(200).json({ product })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getProductById ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const createProduct = async (req, res) => {
    const uploadedIds = []

    try {
        let { categoryId, brandId, name, description, variants } = req.body
        const files = req.files

        if (!categoryId || !brandId || !name || !description || !variants || !files) {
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

        const existingProduct = await Product.findOne({ name })
        if (existingProduct) {
            return res.status(400).json({ message: 'Sản phẩm đã tồn tại' })
        }

        variants = JSON.parse(variants)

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
            name,
            description,
            image: images[0],
            images,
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

const addImage = async (req, res) => {
    const publicIds = []
    try {
        const { productId } = req.params
        const files = req.files

        if (!files) {
            return res.status(400).json({ message: 'Không tìm thấy hình ảnh' })
        }

        const product = await Product.findById(productId)

        for (const file of files) {
            const result = await uploadImageFromBuffer(file.buffer)
            product.images.push({
                url: result.secure_url,
                publicId: result.public_id
            })
            publicIds.push(result.public_id)
        }
        await product.save()

        return res.status(200).json({ message: 'Thêm ảnh thành công', product })
    } catch (error) {
        console.error('Lỗi khi gọi hàm addImage ', error.message)
        publicIds.map(async (publicId) => await deleteImageFromCloudinary(publicId))
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const addVariant = async (req, res) => {
    try {
        const { productId, variant } = req.body

        if (!productId || !variant) {
            return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin' })
        }

        let product = await Product.findById(productId)

        if (!product) {
            return res.status(404).json({ message: 'Không tìm thấy sản phẩm' })
        }

        if (variant.specifications.length === 0) {
            return res.status(400).json({ message: 'Vui lòng mô tả phiên bản' })
        }

        const check = product.variants.find(v => v.sku.toUpperCase() === variant.sku.toUpperCase())
        if (check) {
            return res.status(400).json({ message: 'Sản phẩm đã tồn tại' })
        }

        if (variant.main) {
            product.variants.forEach(v => {
                v.main = false
            })
        }

        product.variants.push(variant)
        await product.save()

        return res.status(200).json({ message: 'Thêm loại sản phẩm thành công', product })
    } catch (error) {
        console.error('Lỗi khi gọi hàm addVariant ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const updateMainVariant = async (req, res) => {
    try {
        const { productId, variant } = req.body

        if (!variant?.sku) {
            return res.status(400).json({ message: 'Không thấy phiên bản' })
        }

        const product = await Product.findById(productId)
        if (!product) {
            return res.status(404).json({ message: 'Sản phẩm không tồn tại' })
        }

        const index = product.variants.findIndex(v => v.sku === variant.sku)
        if (index === -1) {
            return res.status(404).json({ message: 'Phiên bản không thuộc sản phẩm này' })
        }

        product.variants.forEach(v => {
            v.main = v.sku === variant.sku
        })

        if (index > 0) {
            const [selected] = product.variants.splice(index, 1)
            product.variants.unshift(selected)
        }

        await product.save()

        return res.status(200).json({ message: 'Cập nhật sản phẩm chính thành công', product })
    } catch (error) {
        console.error('Lỗi khi gọi hàm updateMainVariant ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const updateVariant = async (req, res) => {
    try {
        const { productId, variant } = req.body

        const product = await Product.findById(productId) 
        if (!product) {
            return res.status(404).json({ message: 'Sản phẩm không tồn tại' })
        }

        const index = product.variants.findIndex(
            v => v.sku === variant.sku
        );

        if (index === -1) {
            return res.status(404).json({ message: 'Phiên bản không tồn tại' });
        }

        product.variants[index].set(variant)
        product.save()

        return res.status(200).json({ message: `Cập nhật phiên bản ${variant.sku} thành công`, product })
    } catch (error) {
        console.error('Lỗi khi gọi hàm updateVariant ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}


const updateMainImage = async (req, res) => {
    try {
        const { productId, image } = req.body

        const product = await Product.findById(productId)

        if (!product) {
            return res.status(404).json({ message: 'Không tìm thấy sản phẩm cần cập nhật'})
        }

        if (image) {
            product.image = image
            product.images = [
                image,
                ...product.images.filter(img => img.publicId !== image.publicId),
            ]
        }

        await product.save()

        return res.status(200).json({ message: 'Cập nhật ảnh đại diện cho sản phẩm thành công', product })
    } catch (error) {
        console.error('Lỗi khi gọi hàm updateMainImage ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const updateStatusProduct = async (req, res) => {
    try {
        const { productId, sku } = req.params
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

        for (const v of product.variants) {
            if (v.sku === sku) {
                v.status = status
            }
        }
        await product.save()

        return res.status(200).json({ message: 'Cập nhật trạng thái thành công', product })
    } catch (error) {
        console.error('Lỗi khi gọi hàm updateStatusProduct ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const updateProduct = async (req, res) => {
    try {
        const { productId, name, categoryId, brandId, description } = req.body

        if (!productId || !name || !categoryId || !brandId || !description) {
            return res.status(400).json({ message: 'Vui lòng gửi đầy đủ thông tin' })
        }

        const product = await Product.findById(productId)
        product.name = name
        product.categoryId = categoryId
        product.brandId = brandId
        product.description = description
        await product.save()

        return res.status(200).json({ message: 'Cập nhật sản phẩm thành công', product })
    } catch (error) {
        console.error('Lỗi khi gọi hàm upadateProduct ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const deleteVariant = async (req, res) => {
    try {
        const { productId, variantId } = req.params

        if (!productId || !variantId) {
            return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin' })
        }

        const product = await Product.findById(productId)

        if (!product) {
            return res.status(404).json({ message: 'Sản phẩm không tồn tại' })
        }

        const variant = product.variants.find(v => v._id.toString() === variantId.toString())
        if (!variant) {
            return res.status(404).json({ message: 'Không tìm thấy phiên bản' })
        }

        if (product.variants.length <= 1) {
            return res.status(400).json({ message: 'Sản phẩm phải có ít nhất 1 phiên bản' })
        }

        const wasMain = variant.main === true

        const filterVariant = product.variants.filter(
            v => v._id.toString() !== variant._id.toString()
        )

        // Nếu xóa phiên bản chính thì chọn phiên bản khác làm chính
        if (wasMain) {
            // Ưu tiên phiên bản đang active, nếu không có thì lấy phiên bản đầu tiên
            const nextMain = filterVariant.find(v => v.isActive) || filterVariant[0]
            filterVariant.forEach(v => {
                v.main = v._id.toString() === nextMain._id.toString()
            })
        }

        product.variants = filterVariant
        await product.save()

        return res.status(200).json({ message: `Xóa phiên bản ${variant.sku} thành công`, product })
    } catch (error) {
        console.error('Lỗi khi gọi hàm deleteVariant ', error.message)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const deleteImage = async (req, res) => {
    try {
        const { productId, publicId } = req.params

        if (!productId || !publicId) {
            return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin' })
        }

        const product = await Product.findById(productId)
        if (!product) {
            return res.status(400).json({ message: 'Không tìm thấy sản phẩm' })
        }

        const isMainImage = product.image?.publicId === publicId

        product.images = product.images.filter(i => i.publicId !== publicId)

        // Nếu xóa ảnh chính -> chọn ảnh đầu tiên còn lại làm ảnh chính, hết ảnh thì null
        if (isMainImage) {
            product.image = product.images[0]
        }

        await deleteImageFromCloudinary(publicId)
        await product.save()

        return res.status(200).json({ message: 'Xóa hình ảnh sản phẩm thành công', product })
    } catch (error) {
        console.error('Lỗi khi gọi hàm deleteImage ', error.message)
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

        return res.status(200).json({ message: 'Xóa sản phẩm thành công', product })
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
    getAllProduct,
    getProductByAdmin,
    getProductById,
    createProduct,
    addVariant,
    addImage,
    updateMainVariant,
    updateVariant,
    updateMainImage,
    updateStatusProduct,
    updateProduct,
    deleteVariant,
    deleteProduct,
    deleteImage
}