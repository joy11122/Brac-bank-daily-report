import {NextResponse} from "next/server";
import {auth} from "@/lib/auth";
export async function requireUser(roles?:Array<"ADMIN"|"OPERATOR">){
 const session=await auth();
 if(!session?.user?.id)return {response:NextResponse.json({error:"Authentication required."},{status:401})};
 if(roles&&!roles.includes(session.user.role))return {response:NextResponse.json({error:"Permission denied."},{status:403})};
 return {user:session.user};
}
