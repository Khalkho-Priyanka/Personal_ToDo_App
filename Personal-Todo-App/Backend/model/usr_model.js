import mongoose from "mongoose"
import bcrypt from "bcryptjs"

const userSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true,
        trim:true,
        maxlength:80
    },
    email:{
        type:String,
        required:true,
        unique:true,
        lower:true,
        trim:true
    },
    phone:{
        type:String,
        trim:true,
        default:""
    },
    bio:{
        type:String,
        trim:true,
        maxlength:300,
        default:""
    },
    password:{
        type:String,
        required:true,
        minlength:6,
        select:false
    }

}, {
    timestamps:true
})

userSchema.pre("save",async function(){
    if(!this.isModified("password"))
        return;
    this.password = await bcrypt.hash(this.password, 10);
})

userSchema.methods.matchPassword= function(plain){
    return bcrypt.compare(plain, this.password);
}
export default mongoose.model("User", userSchema)