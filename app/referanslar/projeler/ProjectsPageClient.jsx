'use client';

import { useState } from 'react';
import Link from 'next/link';
import AnimatedButton from '../../components/AnimatedButton';
import PageHero from '../../components/PageHero';
import { useLanguage } from '../../_context/LanguageContext';
import ReferenceTabs from '../ReferenceTabs';
import { REFERENCE_PROJECTS, SECTOR_LABEL_KEYS, getProjectContent, getProjectPath } from './projectData';

/**
 * Referans Projelerimiz — "Referanslar" sayfasının ikinci sekmesi.
 * İçerik messages/referencesPage/projects.json dosyasından gelir.
 */
export default function ProjectsPageClient() {
  const { t, locale, localizePath } = useLanguage();
  const [activeSector, setActiveSector] = useState('all');

  const sectors = [
    { id: 'all', name: t('referencesPage.categoryAll') },
    // Yalnızca projesi olan sektörler listelenir; proje eklenince filtre kendiliğinden görünür
    ...Object.entries(SECTOR_LABEL_KEYS)
      .filter(([id]) => REFERENCE_PROJECTS.some((project) => project.sector === id))
      .map(([id, key]) => ({ id, name: t(key) })),
  ];
  const visibleProjects =
    activeSector === 'all' ? REFERENCE_PROJECTS : REFERENCE_PROJECTS.filter((project) => project.sector === activeSector);

  const heroBreadcrumbs = [
    t('referencesPage.heroBreadcrumbs.0'),
    t('referencesPage.heroBreadcrumbs.1'),
    t('referencesPage.projects.breadcrumb'),
  ];

  return (
    <div className="bg-white min-h-screen">
      <PageHero
        title={t('referencesPage.projects.heroTitle')}
        subtitle={t('referencesPage.projects.heroSubtitle')}
        breadcrumbs={heroBreadcrumbs}
      />

      <ReferenceTabs active="projects" />

      <section className="pt-10 pb-20 md:pt-16 md:pb-32 px-6">
        <div className="container-wide mx-auto">
          {/* Sektör filtreleri */}
          <div
            role="group"
            aria-label={t('referencesPage.projects.filterLabel')}
            className="flex flex-wrap items-center justify-center gap-2 md:gap-3 mb-10 md:mb-14"
          >
            {sectors.map((sector) => (
              <button
                key={sector.id}
                type="button"
                aria-pressed={activeSector === sector.id}
                onClick={() => setActiveSector(sector.id)}
                className={`px-5 md:px-7 py-2.5 md:py-3 rounded-full text-sm md:text-[15px] font-bold tracking-wide transition-all duration-300 ${
                  activeSector === sector.id
                    ? 'bg-sky-600 text-white shadow-md shadow-sky-500/30'
                    : 'bg-white text-slate-600 hover:text-sky-600 border border-slate-200 hover:border-sky-300'
                }`}
              >
                {sector.name}
              </button>
            ))}
          </div>

          {/* Proje kutucukları: logo kutularıyla aynı kutu, içinde sektör etiketi + başlık */}
          {visibleProjects.length > 0 ? (
            <ul className="grid grid-cols-1 min-[560px]:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {visibleProjects.map((project) => {
                const content = getProjectContent(project, locale);
                return (
                  <li key={project.id}>
                    <Link
                      href={localizePath(getProjectPath(project))}
                      className="flex h-full w-full min-h-[168px] md:min-h-[200px] flex-col items-start justify-between gap-4 p-6 md:p-8 rounded-md bg-[#edf9fc] border border-[#35e2ff] ring-1 ring-[#35e2ff]/45 hover:ring-[#08d6ff] hover:border-[#08d6ff] hover:shadow-[0_8px_24px_rgba(8,214,255,0.14)] hover:-translate-y-0.5 transition-all duration-300"
                    >
                      <span className="text-[13px] font-bold uppercase tracking-[0.1em] text-sky-700">
                        {t(SECTOR_LABEL_KEYS[project.sector])}
                      </span>
                      <h2 className="text-[19px] md:text-[22px] leading-[1.35] font-semibold tracking-[-0.01em] text-slate-900 text-pretty break-words">
                        {content.title}
                      </h2>
                      <span className="inline-flex items-center gap-1 text-sm md:text-[15px] font-semibold text-sky-700">
                        {t('referencesPage.projects.viewProject')}
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M9 18l6-6-6-6" />
                        </svg>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-center text-slate-600">{t('referencesPage.projects.empty')}</p>
          )}
        </div>
      </section>

      <section className="cta-section py-20 md:py-32 bg-slate-50 px-6">
        <div className="container-wide mx-auto text-center max-w-3xl">
          <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-8 tracking-tight">{t('referencesPage.ctaTitle')}</h2>
          <p className="text-slate-600 text-lg leading-relaxed mb-12">{t('referencesPage.ctaText')}</p>
          <AnimatedButton href={`${localizePath('/iletisim')}#contact-form`}>
            {t('referencesPage.ctaButton')}
          </AnimatedButton>
        </div>
      </section>
    </div>
  );
}
