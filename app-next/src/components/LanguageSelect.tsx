'use client'
import { usePathname, useRouter } from 'next/navigation'
import { localeNames, supportedLocales } from '@/lib/i18n'
export function LanguageSelect({ locale }: { locale: string }) {
  const router = useRouter(); const pathname = usePathname()
  return <label className="language"><span className="sr-only">Idioma</span><select value={locale} onChange={(e) => router.push(`${pathname}?lang=${e.target.value}`)}>{supportedLocales.map((item) => <option key={item} value={item}>{localeNames[item]}</option>)}</select></label>
}
