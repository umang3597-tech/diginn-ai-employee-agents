'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';

export default function Footer() {
    const { t } = useLanguage();
    const pathname = usePathname();

    if (pathname?.startsWith('/rms')) return null;

    return (
        <footer className="bg-[var(--bg-surface)] border-t border-[var(--border-color)] mt-20 py-12 px-4 md:px-8 transition-colors duration-500">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
                <div className="space-y-4">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center text-white font-bold">
                            D
                        </div>
                        <span className="text-xl font-bold text-[var(--text-primary)] transition-colors duration-500">DIGINN</span>
                    </div>
                    <p className="text-[var(--text-secondary)] text-sm transition-colors duration-500">
                        {t('footer.tagline')}
                    </p>
                </div>

                <div>
                    <h3 className="text-[var(--text-primary)] font-semibold mb-4 transition-colors duration-500">{t('footer.discover')}</h3>
                    <ul className="space-y-2 text-sm text-[var(--text-secondary)] transition-colors duration-500">
                        <li><Link href="/explore" className="hover:text-primary-400">{t('footer.trending')}</Link></li>
                        <li><Link href="/explore" className="hover:text-primary-400">{t('footer.newArrivals')}</Link></li>
                        <li><Link href="/explore" className="hover:text-primary-400">{t('footer.nearby')}</Link></li>
                    </ul>
                </div>

                <div>
                    <h3 className="text-[var(--text-primary)] font-semibold mb-4 transition-colors duration-500">{t('footer.forRestaurants')}</h3>
                    <ul className="space-y-2 text-sm text-[var(--text-secondary)] transition-colors duration-500">
                        <li><Link href="/partner" className="hover:text-primary-400">{t('footer.partner')}</Link></li>
                        <li><Link href="/rms/login" target="_blank" className="hover:text-primary-400">{t('footer.login')}</Link></li>
                        <li><Link href="/rms/pricing" className="hover:text-primary-400">{t('footer.businessApp')}</Link></li>
                        <li><Link href="/success" className="hover:text-primary-400">{t('footer.success')}</Link></li>
                    </ul>
                </div>

                <div>
                    <h3 className="text-[var(--text-primary)] font-semibold mb-4 transition-colors duration-500">{t('footer.support')}</h3>
                    <ul className="space-y-2 text-sm text-[var(--text-secondary)] transition-colors duration-500">
                        <li><Link href="/help" className="hover:text-primary-400">{t('footer.help')}</Link></li>
                        <li><Link href="/terms" className="hover:text-primary-400">{t('footer.terms')}</Link></li>
                        <li><Link href="/privacy" className="hover:text-primary-400">{t('footer.privacy')}</Link></li>
                    </ul>
                </div>
            </div>
            <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-[var(--border-color)] text-center text-[var(--text-secondary)] text-sm transition-colors duration-500">
                © {new Date().getFullYear()} DIGINN. {t('footer.rights')}
            </div>
        </footer>
    );
}
