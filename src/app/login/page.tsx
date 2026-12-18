import {redirect} from "next/navigation";
import {auth} from "@/lib/auth";
import LoginForm from "@/components/LoginForm";
export default async function LoginPage(){const session=await auth();if(session?.user?.id)redirect("/");return <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10"><LoginForm/></main>;}
