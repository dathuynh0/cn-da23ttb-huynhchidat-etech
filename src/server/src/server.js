import 'dotenv/config'
import express from 'express'
import connectionDB from './config/db.js'
import authRoute from './routes/authRoute.js'
import cookieParser from 'cookie-parser'

const app = express()
const PORT = process.env.PORT || 8080

app.use(express.json())
app.use(cookieParser())

// api
app.use('/api/auth', authRoute)


connectionDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running in ${`http://localhost:8080`}`)
    })
})
