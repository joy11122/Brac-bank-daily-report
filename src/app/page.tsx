import {redirect} from "next/navigation";
import {auth} from "@/lib/auth";
import Dashboard from "@/components/Dashboard";
import AdminLink from "@/components/AdminLink";
export default async function HomePage(){const session=await auth();if(!session?.user?.id)redirect("/login");return <><div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8"><AdminLink/></div><Dashboard/></>;}
