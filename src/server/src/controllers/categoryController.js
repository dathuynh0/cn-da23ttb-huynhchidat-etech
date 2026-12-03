import Category from '../models/Category.js'
import Product from '../models/Product.js'
import {
    uploadImageFromBuffer,
    deleteImageFromCloudinary
} from '../middlewares/uploadMiddleware.js'
import toSlug from '../utils/toSlug.js'

const getAllCategories = async (req, res) => {
    try {
        const [categories, productCounts] = await Promise.all([
            Category.find()
                .collation({ locale: 'vi' })
                .sort({ name: 1 })
                .lean(),
            Product.aggregate([
                { $match: { categoryId: { $ne: null } } },
                { $group: { _id: '$categoryId', count: { $sum: 1 } } }
            ])
        ])

        const countMap = {}
        productCounts.forEach(item => {
            countMap[item._id.toString()] = item.count
        })

        const map = {}
        categories.forEach(category => {
            const id = category._id.toString()
            map[id] = {
                ...category,
                productCount: countMap[id] || 0,
                totalProductCount: countMap[id] || 0,
                children: []
            }
        })

        const tree = []
        categories.forEach(category => {
            const node = map[category._id.toString()]
            const parent = category.parentId && map[category.parentId.toString()]
            if (parent) parent.children.push(node)
            else tree.push(node)
        })

        const accumulate = (node) => {
            node.children.forEach(child => {
                node.totalProductCount += accumulate(child)
            })
            return node.totalProductCount
        }
        tree.forEach(accumulate)

        return res.status(200).json({ categories: tree })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getAllCategories: ', error)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const getCategories = async (req, res) => {
    try {
        const categories = await Category.find({ status: 'active' })
            .populate('parentId', '_id name slug')
            .sort({ name: 1 })
            .lean()

        const map = {}
        categories.forEach(category => {
            map[category._id.toString()] = { ...category, children: [] }
        })

        const tree = []
        categories.forEach(category => {
            const node = map[category._id.toString()]
            const parentId = category.parentId?._id?.toString()

            if (parentId && map[parentId]) {
                map[parentId].children.push(node)
            } else {
                tree.push(node)
            }
        })

        return res.status(200).json({ categories: tree })
    } catch (error) {
        console.error('Lỗi khi gọi hàm getCategories: ', error)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const createCategory = async (req, res) => {
    try {
        const { name, description, parentId } = req.body
        const file = req.file

        if (!name || !description || !file) {
            return res.status(400).json({ message: 'Tên, mô tả và hình ảnh là bắt buộc' })
        }

        const existingCategory = await Category.findOne({ name })
        if (existingCategory) {
            return res.status(400).json({ message: 'Danh mục sản phẩm đã tồn tại' })
        }

        let parent = null
        if (parentId !== null && parentId !== undefined && parentId !== '') {
            parent = await Category.findById(parentId)
            if (!parent) {
                return res.status(400).json({ message: 'Danh mục cha không tồn tại' })
            }
        }

        const result = await uploadImageFromBuffer(file.buffer)
        const slug = toSlug(name)

        const category = await Category.create({
            parentId: parent ? parent._id : null,
            name,
            description,
            image: {
                url: result.secure_url,
                publicId: result.public_id
            },
            slug
        })

        return res.status(201).json({ message: 'Danh mục sản phẩm được tạo thành công', category })
    } catch (error) {
        console.error('Lỗi khi gọi hàm createCategory: ', error)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const updateCategory = async (req, res) => {
    try {
        const { categoryId } = req.params
        const { name, description, status } = req.body
        const file = req.file

        const category = await Category.findById(categoryId)

        if (!category) {
            return res.status(404).json({ message: 'Danh mục sản phẩm không tồn tại' })
        }

        if (file) {
            const result = await uploadImageFromBuffer(file.buffer)
            await deleteImageFromCloudinary(category.image.publicId)
            category.image = {
                url: result.secure_url,
                publicId: result.public_id
            }
        }
        category.name = name || category.name
        category.description = description || category.description
        category.status = status || category.status
        await category.save()

        return res.status(200).json({ message: 'Cập nhật danh mục sản phẩm thành công', category })
    } catch (error) {
        console.error('Lỗi khi gọi hàm updateCategory: ', error)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const updateStatusCategory = async (req, res) => {
    try {
        const { categoryId } = req.params

        const category = await Category.findById(categoryId)

        if (!category) {
            return res.status(404).json({ message: 'Danh mục sản phẩm không tồn tại' })
        }

        const status = category.status === 'active' ? 'hidden' : 'active'

        if (status === 'hidden') {
            await Category.updateMany({ parentId: category._id }, { status: 'hidden' })
        }

        category.status = status
        await category.save()

        return res.status(200).json({ message: 'Cập nhật trạng thái danh mục sản phẩm thành công', category })
    } catch (error) {
        console.error('Lỗi khi gọi hàm updateStatusCategory: ', error)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

const deleteCategory = async (req, res) => {
    try {
        const { categoryId } = req.params

        const category = await Category.findById(categoryId)
        if (!category) {
            return res.status(404).json({ message: 'Danh mục sản phẩm không tồn tại' })
        }

        const hasChildren = await Category.countDocuments({ parentId: category._id })
        if (hasChildren > 0) {
            return res.status(400).json({ message: 'Không thể xóa danh mục sản phẩm có danh mục con' })
        }

        const hasProduct = await Product.countDocuments({ categoryId })
        if (hasProduct) {
            return res.status(400).json({ message: 'Danh mục có sản phẩm không thể xóa' })
        }

        await deleteImageFromCloudinary(category.image.publicId)
        await category.deleteOne()
        return res.status(200).json({ message: 'Xóa danh mục sản phẩm thành công', category })
    } catch (error) {
        console.error('Lỗi khi gọi hàm deleteCategory: ', error)
        return res.status(500).json({ message: 'Lỗi server' })
    }
}

export {
    getCategories,
    
    // admin
    getAllCategories,
    createCategory,
    updateCategory,
    updateStatusCategory,
    deleteCategory
}