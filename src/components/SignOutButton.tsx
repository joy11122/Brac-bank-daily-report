"use client";
import {signOut} from "next-auth/react";
export default function SignOutButton(){return <button onClick={()=>signOut({callbackUrl:"/login"})} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold">Sign out</button>;}
