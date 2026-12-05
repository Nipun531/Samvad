const express=require('express');
const bcrypt=require('bcrypt')
const jwt=require('jsonwebtoken')
const router=express.Router();


const secret='neliofhbg.liehgjawolk.iqfghbvetazs;oik/phjn324ryetjrtm'

module.exports = (prisma) =>{
    router.post('/sign-up',async (req,res)=>{
        try{
            const {username,email,password}=req.body;
            if(!email || ! username || !password){
                return res.status(400).json({msg:'enter full details'});
            }
            const emailExists=await prisma.users.findUnique({where:{email:email}})
            if(emailExists){
                return res.status(400).json({msg:'Email already exists'});
            }
            const userExits=await prisma.users.findUnique({where:{username}});
            if(userExits){
                return res.status(400).json({msg:'Username already exists'})
            }

            const hashedPass=await bcrypt.hash(password,10)
            const data=await prisma.users.create({
                data:{
                    email:email,
                    username:username,
                    password:hashedPass
                }
            })
            return res.status(200).json({msg:'user created',data})

        }catch(e){
            return res.status(500).json({error:e.message})
        }
    })

    router.post('/log-in',async (req,res)=>{
        try{
            const {username,password}=req.body;
            if(!username || !password){
                return res.status(400).json({msg:'enter full details'});
            }
            const user=await prisma.users.findUnique({where:{username}});
            if(!user){
                return res.status(400).json({msg:'User does not exist'})
            }
            const match=await bcrypt.compare(password,user.password);
            if(!match){
                return res.status(400).json({msg:'Wrong Password'})
            }
            
            const token=jwt.sign(
                {user_uuid:user.user_uuid,username:user.username},
                secret,
                {expiresIn:'7d'}
            )

            res.json({
                msg: "Login successful",
                token
            });


        }catch(e){
            return res.status(500).json({error:e.message})
        }
    })

    return router
}