import mongoose from 'mongoose'

const connectionDB = async () => {
    try {
        await mongoose.connect(process.env.CONNECTION_STRING)
        console.log(`Kết nối với CSDL thành công!`)
    } catch (error) {
        console.error(`Kết nối với CSDL thất bại: ${error.message}`)
        process.exit(1)
    }
}

export default connectionDB