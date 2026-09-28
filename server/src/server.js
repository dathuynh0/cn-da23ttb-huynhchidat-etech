import 'dotenv/config'
import express from 'express'
import connectionDB from './config/db.js'

const app = express()

app.get('/', (req, res) => {
    res.send('Hello my app')
})

connectionDB().then(() => {
    app.listen(8080, () => {
        console.log(`Server running in ${`http://localhost:8080`}`)
    })
})
