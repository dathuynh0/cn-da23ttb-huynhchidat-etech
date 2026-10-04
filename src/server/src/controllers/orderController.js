import crypto from 'crypto'

const createOrder = async (req, res) => {
    try {
        const user = req.user
        const { address, productItems, subtotal, voucher, paymentMethod } = req.body

        if (!address || !productItems || !subtotal || paymentMethod) {
            return res.status(400).json({ message: 'Vui lòng cung cấp đầy đủ thông tin' })
        }

        const orderCode = crypto.randomBytes(4).toString('hex').toUpperCase()
    } catch (error) {
        console.error('Lỗi khi gọi hàm createOrder ', error)
        return res.status(500).json({ message: 'Lỗi server' })   
    }
}

export {
    createOrder
}