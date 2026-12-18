import Link from "next/link";
import {auth} from "@/lib/auth";
export default async function AdminLink(){const session=await auth();if(session?.user?.role!=="ADMIN")return null;return <Link href="/admin/users" className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold">Manage users</Link>;}
