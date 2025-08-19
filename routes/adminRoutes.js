import express from 'express'
import { deleteMusic, getMusic, login, register, uploadMusic } from '../controllers/adminController.js'
import upload from '../middleware/multer.js'

const adminRoutes = express.Router()

adminRoutes.post('/register',register)
adminRoutes.post('/login',login)
adminRoutes.post('/add-music',upload.fields([{name:'music',maxCount:1},{name:'image',maxCount:1}]),uploadMusic)
adminRoutes.get('/get-music',getMusic)
adminRoutes.delete('/delete-music/:id',deleteMusic)

export default adminRoutes