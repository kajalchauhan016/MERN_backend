const mongoose = require("mongoose");

const LoginSchema =  new mongoose.Schema({
    username:{type:String,required:true},
    email:{type:String,required:true , unique:true},
    password:{type:String, required:true},
    otp: { type: String, required: false }, 
    otpExpiresAt: { type: Date }           
},
  { timestamps: true } );


const collection = new mongoose.model("users", LoginSchema);
module.exports = mongoose.model('User',LoginSchema);
