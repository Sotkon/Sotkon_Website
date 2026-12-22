import Link from 'next/link'
import { LanguageSelect } from './LanguageSelect'
export function Header({ locale = 'pt' }: { locale?: string }) { return <header className="header"><Link href={`/?lang=${locale}`} className="brand" aria-label="Sotkon, início"><span className="brand-mark">S</span><span>SOTKON</span></Link><nav aria-label="Navegação principal"><Link href={`/news?lang=${locale}`}>Notícias</Link><a href="#footer">Sotkon Waste Systems</a></nav><LanguageSelect locale={locale} /></header> }
export function Footer() { return <footer id="footer"><span className="brand-footer">SOTKON</span><p>Sistemas simples e eficientes para a recolha urbana de resíduos.</p><p>Demo institucional — conteúdo e imagens de demonstração.</p></footer> }
