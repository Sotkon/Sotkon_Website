import Link from 'next/link'
import { Header, Footer } from '@/components/SiteChrome'
export default function NotFound(){return <><Header/><main className="container section"><p className="kicker">404</p><h1>Página não encontrada.</h1><p>O endereço pode estar desatualizado ou a notícia já não está publicada.</p><Link className="button" href="/news">Ver notícias</Link></main><Footer/></>}
