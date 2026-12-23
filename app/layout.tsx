import type { Metadata } from 'next';
import './globals.css';
export const metadata:Metadata={title:'MinderMap — um lugar para suas ideias',description:'Crie mapas mentais, conecte ideias e continue de qualquer dispositivo.',icons:{icon:'/favicon.svg'}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="pt-BR"><body>{children}</body></html>;}
