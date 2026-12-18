import { Schema, models, model } from "mongoose";
const UserSchema = new Schema({name:{type:String,required:true,trim:true,maxlength:100},email:{type:String,required:true,unique:true,lowercase:true,trim:true},passwordHash:{type:String,required:true},role:{type:String,enum:["ADMIN","OPERATOR"],default:"OPERATOR",required:true},active:{type:Boolean,default:true}},{timestamps:true,versionKey:false});
export default models.User || model("User",UserSchema);
