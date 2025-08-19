import adminModel from '../models/adminSchema.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import path from 'path';
import musicModel from '../models/musicModel.js';

const register = async(req ,res) => {
    try {
        const {username,email,password} = req.body;

        if(!username || !email || !password) {
            return res.status(400).json({success:false,message:"All fields Are required"})
        }

        const existUser =await adminModel.findOne({email})
         if(existUser){
           return res.status(409).json({success:false,message:"user already exists"})
         }
         const salt =await bcrypt.genSalt(10);
         const hashPassword = await bcrypt.hash(password,salt);

         const newUser =new adminModel({
            username,
            email,
            password:hashPassword
         })
         await newUser.save()
        
         const token = jwt.sign({id:newUser._id},process.env.JWT_SECRET,{expiresIn:'7d'})

         res.cookie(token,{
            httpOnly:false,
            secure:false,
            sameSite:'Lax',
            maxAge: 7* 24 * 60 * 60 *1000
         })
         const userRespose = {
            id: newUser._id,
            username:newUser.name,
            email:newUser.email,

         }
        
         res.status(201).json({success:true,message:"Register Successfull",user:userRespose,token})
    } catch (error) {
        console.error(error)
        res.status(500).json({success:false,message:"Internal server error"})
    }
 }

const login = async (req,res) => {
    try {
        const {email,password} =req.body
        if(!email || !password){
             return res.status(400).json({success:false,message:"All fields Are required"})
        }
        const user = await adminModel.findOne({email})
         if(!user){
            return res.status(400).json({success:false,message:"User not found"})
         }
         const isPsswordValid = await bcrypt.compare(password,user.password)
         if(!isPsswordValid){
            return res.status(401).json({success:false,message:"Invalid credential"})
         }

         const token = jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:'7d'})
         res.cookie('token',{
            httpOnly:false,
            secure:false,
            sameSite:"Lax",
            maxAge: 7 * 24 * 60 * 60 *1000
         })

         const userRespose = {
            id:user._id,
            username:user.name,
            email:user.email,
         }

         res.status(201).json({success:true,message:"Login Successfully",user:userRespose,token})

    } catch (error) {
         console.error(error)
        res.status(500).json({success:false,message:"Internal server error"})
   
    }
}

const uploadMusic = async (req,res) => {
try {
    const {title,artist} = req.body
   if(!title || !artist) {
      return res.status(400).json({success:false,message:"All fields are required"});
   }

   const musicFile = req.files.music?.[0]
   const imageFile = req.files.image?.[0]
   // const musicFile = req.files.music ? req.files.music[0] : null;
   // const imageFile = req.files.image ? req.files.image[0] : null;
 console.log(musicFile)
 console.log(imageFile)

   if(!musicFile){
      return res.status(400).json({success:false, message:"No music file upload"})
   }
    if(!imageFile){
      return res.status(400).json({success:false, message:" Image file is required"})
   }
   
   const allowedExtention = ['.mp3','.wav','.jpg','.jpeg','.png','.webp']
   const musicExt = path.extname(musicFile.originalname).toLowerCase()
   const imageExt = path.extname(imageFile.originalname).toLowerCase()

   if(!allowedExtention.includes(musicExt) || !allowedExtention.includes(imageExt)){
      return res.status(400).json({success:false,message:"Invalid file type. only audio(.mp3,.wav) and image(.jpg,.jpeg,.png) files are allowed..."})
   }

   const filePath = musicFile.path
   const imageFilePath = imageFile.path

   const music = new musicModel({
      title,
      artist,
      filePath,
      imageFilePath
   })
 

   await music.save()
   res.status(201).json({success:true,message:"Music uploaded successfully",music})

} catch (error) {
     console.error(error)
        res.status(500).json({success:false,message:"Internal server error"})
   
}  

}

const getMusic =async (req,res) => {
   try {
      const musics = await musicModel.find()
      if(!musics){
         return res.status(400).json({success:false,message:"No music Found"})
      }
      res.status(201).json({success:true,musics})
   } catch (error) {
        console.error(error)
        res.status(500).json({success:false,message:"Internal server error"})
   
   }
}

const deleteMusic = async (req,res) => {
   try {
      const {id} = req.params;

      const music = await musicModel.findByIdAndDelete(id)
      
      if(!music){
          return res.status(400).json({success:false,message:"No music Found"})
   
      }
      res.status(201).json({success:true,message:"Music Deleted successfully"})
   } catch (error) {
       console.error(error)
        res.status(500).json({success:false,message:"Internal server error"})
   
   }
}

 export {register,login ,uploadMusic,getMusic,deleteMusic}