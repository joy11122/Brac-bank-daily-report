import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import {connectToDatabase} from "@/lib/mongodb";
import User from "@/models/User";
type AuthUserRecord={_id:unknown;name:string;email:string;passwordHash:string;role:"ADMIN"|"OPERATOR"};
export const {handlers,auth,signIn,signOut}=NextAuth({
 session:{strategy:"jwt",maxAge:8*60*60},pages:{signIn:"/login"},
 providers:[Credentials({credentials:{email:{label:"Email",type:"email"},password:{label:"Password",type:"password"}},async authorize(credentials){
 const email=typeof credentials.email==="string"?credentials.email.toLowerCase().trim():"";
 const password=typeof credentials.password==="string"?credentials.password:"";
 if(!email||!password||password.length>200)return null;
 await connectToDatabase();
 const user=await User.findOne({email,active:true}).lean().exec() as AuthUserRecord|null;
 if(!user||!(await bcrypt.compare(password,user.passwordHash)))return null;
 return {id:String(user._id),name:user.name,email:user.email,role:user.role};
 }})],
 callbacks:{async jwt({token,user}){if(user){token.userId=user.id;token.role=(user as {role?:"ADMIN"|"OPERATOR"}).role??"OPERATOR";}return token;},async session({session,token}){if(session.user){session.user.id=String(token.userId??token.sub??"");session.user.role=token.role==="ADMIN"?"ADMIN":"OPERATOR";}return session;}}
});
