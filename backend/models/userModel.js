import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name:{type:String, required:true},
    email:{type:String, required:true, unique:true},
    password:{type:String, required:true},
    image:{type:String, default:''},
    age:{type:Number, default:null},
    dob:{type:String, default:''},
    foodInterests:{type:Array, default:[]},
    cartData:{type:Object, default:{}},
    favouriteData:{type:Object, default:{}},
    savedAddresses:{type:Array, default:[]}
},{minimize:false})

const userModel = mongoose.model.user || mongoose.model("user", userSchema);

export default userModel;

