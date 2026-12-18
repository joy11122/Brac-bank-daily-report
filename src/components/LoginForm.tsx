"use client";
import {FormEvent,useState} from "react";
import {useRouter} from "next/navigation";
import {signIn} from "next-auth/react";
export default function LoginForm(){
 const router=useRouter();
 const [email,setEmail]=useState("");const [password,setPassword]=useState("");const [error,setError]=useState("");const [busy,setBusy]=useState(false);
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError("");try{const result=await signIn("credentials",{email,password,redirect:false});if(result?.error)setError("Email or password is incorrect, or this account is inactive.");else router.replace("/");}catch{setError("Unable to sign in. Please try again.");}finally{setBusy(false);}}
 return <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"><p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">BRAC Microfinance</p><h1 className="mt-2 text-2xl font-bold">Sign in</h1><p className="mt-2 text-sm text-slate-600">Use your assigned reporting account.</p><label className="mt-6 block text-sm font-medium">Email<input required type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-lg border px-3 py-2.5"/></label><label className="mt-4 block text-sm font-medium">Password<input required type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-lg border px-3 py-2.5"/></label>{error?<p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>:null}<button disabled={busy} className="mt-6 w-full rounded-lg bg-emerald-800 px-4 py-3 font-semibold text-white disabled:opacity-50">{busy?"Signing in…":"Sign in"}</button></form>;
}
