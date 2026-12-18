import {redirect} from "next/navigation";
import Link from "next/link";
import {auth} from "@/lib/auth";
import AdminUserManager from "@/components/AdminUserManager";
import SignOutButton from "@/components/SignOutButton";
export default async function AdminUsersPage(){const session=await auth();if(!session?.user?.id)redirect("/login");if(session.user.role!=="ADMIN")redirect("/");return <main className="mx-auto max-w-6xl px-5 py-8"><div className="flex items-center justify-between"><Link href="/" className="text-sm font-semibold text-emerald-800">← Dashboard</Link><SignOutButton/></div><h1 className="mt-5 text-3xl font-bold">User administration</h1><p className="mt-2 text-sm text-slate-600">Manage access to daily reporting.</p><AdminUserManager/></main>;}
