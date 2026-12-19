import jwt from "jsonwebtoken"
import User from "../model/usr_model.js";

const signToken= (id) => jwt.sign({id},process.env.JWT_SECRET,{
    expiresIn: process.env.JWT_EXPIRES_IN 
});

const publicUser = (u) => ({
    id: u._id,
    name: u.name,
    email: u.email,
    phome: u.phone,
    bio: u.bio,
    createdAt: u.createdAt
});

const emailRe= /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

//user regsitration, email and password verification
export const register = async(req, res) => {
    try{
        const {name, email, password} = req.body;
        if(!name || !email || !password)
            return res.status(400).json({message: "Name, Email and Password are required"});
        if(!emailRe.test(email))
            return res.status(400).json({message:"Enter a valid Email address"});
        if(password.length < 6)
            return res.status(400).json({message: "Password must be atleast 6 characters"});
        
        const userExist = await User.findOne({email: String(email).toLowerCase()});
        if(userExist){
            return res.status(409).json({message: "Email already exists"})
        }

        const user= await User.create({name, email, password});
        return res.status(201).json({token: signToken(user._id), user:publicUser(user)});

    } catch(error) {
        res.status(500).json({message: "Registration failed"})
    }
}

//user login and check password match
export const login = async(req, res) => {
    try{
        const{email, password} = req.body;
        if(!email || !password)
            return res.status(400).json({message: "Email and password are required"});
        
        const user= await User.findOne({email: String(email).toLowerCase()}).select("+password");
        if(!user || !(await user.matchPassword(password)))
            return res.status(401).json({message: "Invalid email or password"});
        res.json({ token: signToken(user._id), user:publicUser(user)});

    }catch(error) {
        res.status(500).json({message: "Login failed"})
    }
}

// return currently loggedin user information to frontend
export const getMe= (req,res) => {
    res.json({user: publicUser(req.user)});
}

//update existing profile
export const updateProfile = async(req, res) => {
    try{
        const{ name, email, phone, bio}= req.body;
        const user= req.user;

        if(name !== undefined){
            if(!String(name).trim()) return res.status(400).json({message: "Name cannot be empty"});
            user.name= name;
        }
        if(email !== undefined && email.toLowerCase() !== user.email){
            if(!emailRe.test(email))
                return res.status(400).json({message: "Enter a valid email address"});
            const taken = await User.findOne({ email: email.toLowerCase()});
            if(taken) return res.status(409).json({message: "Email already in use"});
            user.email= email;
        }
        if(phone !== undefined) user.phone = phone;
        if(bio !== undefined) user.bio = bio;
        
        await user.save();
        res.json({user: publicUser(user)});
    } catch(error){
        res.status(500).json({message: "Could not update the profile"});
    }
}

//change user password
export const changePassword= async(req, res) => {
    try{
        const{currentPassword, newPassword} =req.body;
        if(!currentPassword || !newPassword)
            return res.status(400).json({message: "Current and New Password required"});
        if(newPassword.length < 6)
            return res.status(401).json({message:"Current password is incorrect"});

        user.password= newPassword;
        await user.save();
        res.json({message: "Password update"});
    } catch(error){
        res.status(500).json({message: "Could not change password"})
    }
}

