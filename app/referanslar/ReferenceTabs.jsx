'use client';

import Link from 'next/link';
import PropTypes from 'prop-types';
import { useLanguage } from '../_context/LanguageContext';

/**
 * Referanslar / Referans Projeleri sekmeleri.
 * Sekmeler gerçek bağlantıdır (her biri ayrı adres): link paylaşılabilir, klavye ile doğal olarak gezilir.
 */
export default function ReferenceTabs({ active }) {
  const { t, localizePath } = useLanguage();
  const tabs = [
    { id: 'references', href: '/referanslar', label: t('referencesPage.projects.tabReferences') },
    { id: 'projects', href: '/referanslar/projeler', label: t('referencesPage.projects.tabProjects') },
  ];

  return (
    <nav aria-label={t('referencesPage.projects.tabsLabel')} className="bg-white border-b border-slate-200">
      <div className="container-wide mx-auto flex justify-center md:gap-10">
        {tabs.map((tab) => {
          const isActive = tab.id === active;
          return (
            <Link
              key={tab.id}
              href={localizePath(tab.href)}
              aria-current={isActive ? 'page' : undefined}
              className={`group relative flex flex-1 md:flex-none items-center justify-center min-h-[56px] md:min-h-[68px] px-1 text-center text-[15px] md:text-[17px] font-bold tracking-tight transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sky-500 ${
                isActive ? 'text-slate-900' : 'text-slate-600 hover:text-sky-600'
              }`}
            >
              {tab.label}
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 -bottom-px h-[3px] rounded-t-[3px] bg-sky-600 origin-left transition-transform duration-300 ${
                  isActive ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

ReferenceTabs.propTypes = {
  active: PropTypes.oneOf(['references', 'projects']).isRequired,
};
