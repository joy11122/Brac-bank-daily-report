import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import {connectToDatabase} from "@/lib/mongodb";
import User from "@/models/User";

type AuthUserRecord={_id:unknown;name:string;email:string;passwordHash:string;role:"ADMIN"|"OPERATOR"};

export const {handlers,auth,signIn,signOut}=NextAuth({
 session:{strategy:"jwt",maxAge:8*60*60},
 pages:{signIn:"/login"},
 providers:[
  Credentials({
   credentials:{email:{label:"Email",type:"email"},password:{label:"Password",type:"password"}},
   async authorize(credentials){
    const email=typeof credentials.email==="string"?credentials.email.toLowerCase().trim():"";
    const password=typeof credentials.password==="string"?credentials.password:"";
    if(!email||!password||password.length>200)return null;
    await connectToDatabase();
    const user=await User.findOne({email,active:true}).lean().exec() as AuthUserRecord|null;
    if(!user||!(await bcrypt.compare(password,user.passwordHash)))return null;
    return {id:String(user._id),name:user.name,email:user.email,role:user.role};
   }
  }),
  Google({
   clientId:process.env.AUTH_GOOGLE_ID??"",
   clientSecret:process.env.AUTH_GOOGLE_SECRET??""
  })
 ],
 callbacks:{
  async signIn({user,account,profile}){
   if(account?.provider!=="google")return true;
   const email=user.email?.toLowerCase().trim();
   const googleProfile=profile as {email_verified?:boolean}|undefined;
   if(!email||googleProfile?.email_verified!==true)return false;
   await connectToDatabase();
   const existing=await User.findOne({email,active:true}).select("_id").lean().exec();
   return Boolean(existing);
  },
  async jwt({token,user,account}){
   if(account?.provider==="google"&&user.email){
    await connectToDatabase();
    const existing=await User.findOne({email:user.email.toLowerCase(),active:true}).lean().exec() as AuthUserRecord|null;
    if(existing){
     token.userId=String(existing._id);
     token.role=existing.role;
     token.name=existing.name;
     token.email=existing.email;
    }
   }else if(user){
    token.userId=user.id;
    token.role=(user as {role?:"ADMIN"|"OPERATOR"}).role??"OPERATOR";
    token.name=user.name;
   }
   return token;
  },
  async session({session,token}){
   if(session.user){
    session.user.id=String(token.userId??token.sub??"");
    session.user.name=typeof token.name==="string"?token.name:session.user.name;
    session.user.role=token.role==="ADMIN"?"ADMIN":"OPERATOR";
   }
   return session;
  }
 }
});
