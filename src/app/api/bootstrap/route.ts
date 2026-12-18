import {NextRequest,NextResponse} from "next/server";
import bcrypt from "bcryptjs";
import {connectToDatabase} from "@/lib/mongodb";
import User from "@/models/User";
export const runtime="nodejs";
export async function POST(request:NextRequest){
 const secret=process.env.BOOTSTRAP_SECRET;
 if(!secret||request.headers.get("x-bootstrap-secret")!==secret)return NextResponse.json({error:"Invalid bootstrap credentials."},{status:401});
 try{const body=await request.json() as Record<string,unknown>;const name=typeof body.name==="string"?body.name.trim():"";const email=typeof body.email==="string"?body.email.toLowerCase().trim():"";const password=typeof body.password==="string"?body.password:"";
 if(name.length<2||name.length>100||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<12||password.length>200)return NextResponse.json({error:"Provide a name, valid email and password of at least 12 characters."},{status:400});
 await connectToDatabase();if(await User.exists({role:"ADMIN"}))return NextResponse.json({error:"An administrator is already configured. Bootstrap is closed."},{status:409});
 const user=await User.create({name,email,passwordHash:await bcrypt.hash(password,12),role:"ADMIN"});
 return NextResponse.json({data:{id:String(user._id),name:user.name,email:user.email,role:user.role}},{status:201});
 }catch(error){if(typeof error==="object"&&error!==null&&"code"in error&&error.code===11000)return NextResponse.json({error:"This email is already registered."},{status:409});console.error("Bootstrap failed",error);return NextResponse.json({error:"Could not create initial administrator."},{status:503});}
}
