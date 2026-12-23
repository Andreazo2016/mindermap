import { headers } from 'next/headers';
import { devLoginEnabled, getUser } from '@/lib/auth';
import MinderApp from './minder-app';
export const dynamic='force-dynamic';
export default async function Home({searchParams}:{searchParams:Promise<{erro?:string}>}){const user=await getUser(await headers());const {erro}=await searchParams;return <MinderApp user={user?{id:user.userId,name:user.name,email:user.email}:null} signIn="/entrar" signOut="/sair" loginError={!user&&!!erro} devLogin={devLoginEnabled}/>;}
