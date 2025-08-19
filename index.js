import express from "express";
import cors from 'cors'
import dotenv from 'dotenv'
import connectDB from "./config/mongoDB.js";
import adminRoutes from "./routes/adminRoutes.js";
dotenv.config()
connectDB()


const app = express()
app.use(express.json())
app.use(express.urlencoded({ extended: true }));
app.use(cors())
app.use('/uploads', express.static('uploads'));

app.get('/',(req ,res )=>{
    res.send("hello world")
})

app.use('/api/admin',adminRoutes)

const PORT = process.env.PORT || 4000
app.listen(PORT ,()=>{
    console.log(`server is running port no ${PORT}`)
})