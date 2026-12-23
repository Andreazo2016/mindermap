import {getChatGPTUser,chatGPTSignInPath,chatGPTSignOutPath} from './chatgpt-auth';
import MinderApp from './minder-app';
export const dynamic='force-dynamic';
export default async function Home(){const user=await getChatGPTUser();return <MinderApp user={user?{id:user.userId,name:user.displayName,email:user.email}:null} signIn={chatGPTSignInPath('/')} signOut={chatGPTSignOutPath('/')}/>;}
