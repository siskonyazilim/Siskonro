'use client';

import Image from 'next/image';
import Link from 'next/link';
import PropTypes from 'prop-types';
import AnimatedButton from '../../../components/AnimatedButton';
import PageHero from '../../../components/PageHero';
import { useLanguage } from '../../../_context/LanguageContext';
import { REFERENCE_PROJECTS, SECTOR_LABEL_KEYS, getProjectContent } from '../projectData';

/* ── Küçük yapı taşları ────────────────────────────────────────────────────── */

function Eyebrow({ children }) {
  return (
    <span className="block mb-4 text-xs leading-4 font-bold uppercase tracking-[0.1em] text-cyan-700">{children}</span>
  );
}

/** Başlıkların üstündeki hap etiket (ana başlıktaki sektör etiketiyle aynı görünüm). */
function Pill({ children }) {
  return (
    <span className="inline-flex items-center min-h-[28px] px-3.5 py-1 rounded-full border border-sky-200 bg-sky-50 text-sky-700 text-xs font-bold uppercase tracking-[0.1em]">
      {children}
    </span>
  );
}

/** Sola yaslı bölüm başlığı ("Çözüm Mimarisi", "SSS"): diğer bölümlerin sol başlığıyla aynı görünüm. */
function SectionHeading({ eyebrow, title }) {
  return (
    <div className="mb-8 md:mb-10">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="text-3xl md:text-4xl font-bold leading-tight text-slate-900">{title}</h2>
    </div>
  );
}

function Paragraphs({ items }) {
  return (
    <div className="space-y-4">
      {items.map((text) => (
        <p key={text} className="text-[17px] md:text-lg leading-relaxed text-slate-700 text-pretty">
          {text}
        </p>
      ))}
    </div>
  );
}

/** Ortalı bölüm: yalnızca "Çözüm Mimarisi" (sitenin ortak bölüm başlığıyla). */
function CenteredSection({ eyebrow, title, alt = false, children }) {
  return (
    <section className={`py-12 md:py-20 px-6 ${alt ? 'bg-slate-50' : 'bg-white'}`}>
      <div className="container-wide mx-auto">
        <SectionHeading eyebrow={eyebrow} title={title} />
        {children}
      </div>
    </section>
  );
}

/** Solda üst başlık + başlık, sağda içerik: "İhtiyaç", "Çözüm", "Kullanılan Teknoloji", "Entegrasyonlar", "Kazanımlar". */
function SplitSection({ eyebrow, title, alt = false, children }) {
  return (
    <section className={`py-12 md:py-20 px-6 ${alt ? 'bg-slate-50' : 'bg-white'}`}>
      <div className="container-wide mx-auto grid lg:grid-cols-[5fr_7fr] gap-6 lg:gap-14 items-start">
        <div>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 className="text-3xl md:text-4xl font-bold leading-tight text-slate-900">{title}</h2>
        </div>
        {children}
      </div>
    </section>
  );
}

/* ── Çözüm mimarisi şeması (gerçek metin, görsel değil) ────────────────────── */

const NODE_BASE = 'flex flex-col items-center justify-center gap-1 p-3 text-center';
const NODE_VARIANTS = {
  default: 'min-h-[80px] border border-slate-300 rounded-xl bg-white',
  main: 'min-h-[80px] border border-sky-700 rounded-xl bg-sky-700',
  decision: 'min-h-[80px] border-2 border-amber-600 rounded-full bg-white',
  stop: 'min-h-[64px] border-[1.5px] border-red-600 rounded-xl bg-red-50',
  // Alternatif yol (ör. "tekrar ölç", "OCR ile oku") ve bilgi notu (ör. "çevrimdışı yedek")
  alt: 'min-h-[64px] border-[1.5px] border-amber-600 rounded-xl bg-amber-50',
  note: 'min-h-[64px] border border-dashed border-slate-400 rounded-xl bg-slate-50',
};
const NODE_TITLE_COLOR = { default: 'text-slate-900', main: 'text-white', decision: 'text-slate-900', stop: 'text-red-700', alt: 'text-amber-800', note: 'text-slate-800' };
const NODE_SUB_COLOR = { default: 'text-slate-600', main: 'text-sky-100', decision: 'text-slate-600', stop: 'text-red-700', alt: 'text-amber-800', note: 'text-slate-600' };
const BRANCH_LABEL_COLOR = { stop: 'text-red-700', alt: 'text-amber-800', note: 'text-slate-500' };

function FlowNode({ title, sub, desc, variant = 'default', className = '' }) {
  return (
    <div className={`${NODE_BASE} ${NODE_VARIANTS[variant]} ${className}`}>
      <strong className={`text-base leading-tight font-semibold ${NODE_TITLE_COLOR[variant]}`}>{title}</strong>
      {sub && (
        <span className={`text-[11px] leading-[1.3] font-semibold uppercase tracking-[0.08em] ${NODE_SUB_COLOR[variant]}`}>
          {sub}
        </span>
      )}
      {desc && <span className="font-archivo text-sm leading-snug text-slate-600 text-pretty">{desc}</span>}
    </div>
  );
}

function FlowArrow({ label }) {
  return (
    <li
      aria-hidden={label ? undefined : 'true'}
      className={`relative flex items-center justify-center h-11 lg:h-20 lg:flex-[0_0_72px] ${label ? 'text-sky-700' : 'text-slate-500'}`}
    >
      <svg className="w-8 lg:w-12 h-4 rotate-90 lg:rotate-0" viewBox="0 0 48 16" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 8h42M38 3l6 5-6 5" />
      </svg>
      {label && (
        <b className="ml-2 lg:ml-0 lg:absolute lg:top-3.5 lg:inset-x-0 text-center text-[11px] font-bold uppercase tracking-[0.08em]">
          {label}
        </b>
      )}
    </li>
  );
}

function FlowDiagram({ flow }) {
  return (
    <figure className="p-5 md:p-8 border border-cyan-300/70 rounded-3xl md:rounded-[32px] bg-white">
      <ol className="flex flex-col lg:flex-row lg:items-start">
        {flow.steps.flatMap((step, index) => {
          const items = [
            <li key={step.title} className="flex flex-col lg:flex-1 min-w-0">
              <FlowNode title={step.title} sub={step.sub} desc={step.desc} variant={step.variant} />
              {/* Yan dallar: bir adımın birden fazla dalı olabilir (ör. "tekrar ölç" + "tamire ayrılır") */}
              {[].concat(step.branch || []).map((branch) => {
                const branchVariant = branch.variant || 'stop';
                return (
                  <div key={branch.title} className="flex flex-row lg:flex-col items-center lg:items-stretch mt-2 lg:mt-0 pl-6 lg:pl-0">
                    <div className={`flex items-center justify-center gap-1.5 lg:h-10 pr-2 lg:pr-0 text-[11px] font-bold uppercase tracking-[0.08em] ${BRANCH_LABEL_COLOR[branchVariant]}`}>
                      <svg className="w-3.5 h-6 lg:w-4 lg:h-7 -rotate-90 lg:rotate-0" viewBox="0 0 16 28" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M8 2v22M3 19l5 5 5-5" />
                      </svg>
                      {branch.label}
                    </div>
                    <FlowNode title={branch.title} sub={branch.sub} variant={branchVariant} className="flex-1" />
                  </div>
                );
              })}
            </li>,
          ];
          if (index < flow.steps.length - 1) {
            items.push(<FlowArrow key={`${step.title}-arrow`} label={step.nextLabel} />);
          }
          return items;
        })}
      </ol>
      {flow.band && (
        <p className="mt-5 px-4 py-2.5 rounded-[10px] bg-sky-700 font-archivo text-sm leading-normal font-semibold text-white text-center">
          {flow.band}
        </p>
      )}
      {flow.caption && (
        <figcaption className="font-archivo mt-5 text-base leading-relaxed text-slate-700 text-center">{flow.caption}</figcaption>
      )}
    </figure>
  );
}

/* ── Sayfa ─────────────────────────────────────────────────────────────────── */

export default function ProjectDetailClient({ projectId }) {
  const { t, locale, localizePath } = useLanguage();
  const project = REFERENCE_PROJECTS.find((item) => item.id === projectId);
  const content = getProjectContent(project, locale);
  const sectorName = t(SECTOR_LABEL_KEYS[project.sector]);
  const p = (key) => t(`referencesPage.projects.${key}`);

  const heroBreadcrumbs = [
    t('referencesPage.heroBreadcrumbs.0'),
    t('referencesPage.heroBreadcrumbs.1'),
    p('breadcrumb'),
    sectorName,
  ];

  return (
    <div className="bg-white min-h-screen">
      <article>
        {/* Hero sade kalır: başlık her projede "Referans Projelerimiz"; proje adı aşağıdaki bölümdedir */}
        <PageHero
          title={p('heroTitle')}
          subtitle={p('heroSubtitle')}
          breadcrumbs={heroBreadcrumbs}
        />

        {/* Proje başlığı: sektör etiketi + proje adı + kısa açıklama, ortalı */}
        <section className="pt-12 md:pt-20 px-6 bg-white">
          <div className="container-wide mx-auto">
            {/* Başlık bölüm genişliğine yayılır; masaüstünde iki satıra sığacak boyutta */}
            <div className="text-center">
              <Pill>{p('sectorLabel').replace('{sector}', sectorName)}</Pill>
              <h2 className="mt-5 text-[clamp(1.6rem,3.1vw,2.85rem)] font-bold leading-[1.18] tracking-tight text-slate-900 text-balance">
                {content.title}
              </h2>
              <p className="mt-5 max-w-3xl mx-auto text-[17px] md:text-lg leading-relaxed text-slate-600 text-pretty">
                {content.heroSubtitle}
              </p>
            </div>
          </div>
        </section>

        {/* Proje özeti */}
        <section className="py-10 md:py-16 px-6 bg-white">
          <div className="container-wide mx-auto">
            <div className="p-6 md:p-12 border border-slate-200 rounded-3xl bg-gradient-to-br from-slate-50 to-white shadow-sm">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 md:gap-12">
                <div className="min-w-0">
                  <Eyebrow>{p('summaryEyebrow')}</Eyebrow>
                  <p className="text-lg md:text-xl leading-[1.6] text-slate-800 text-pretty">{content.summary}</p>
                </div>
                <Link
                  href={localizePath('/onsuite')}
                  className="shrink-0 self-start rounded-lg transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-500"
                >
                  <Image
                    src="/assets/onsuite/modul/onsuite_trace.svg"
                    alt="OnSuite Trace"
                    width={190}
                    height={68}
                    className="w-[140px] md:w-[190px] h-auto"
                  />
                </Link>
              </div>
              <dl className="grid grid-cols-1 min-[480px]:grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-6 mt-8 pt-6 border-t border-slate-200">
                {content.info.map((item) => (
                  <div key={item.label} className="flex flex-col-reverse gap-1">
                    <dt className="font-archivo text-sm leading-5 font-medium text-slate-600">{item.label}</dt>
                    <dd className="[font-family:var(--font-heading-primary)] text-2xl md:text-[28px] leading-tight font-bold tracking-tight text-slate-900">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* Çözüm mimarisi */}
        {content.flow && (
          <CenteredSection eyebrow={p('architectureEyebrow')} title={content.flow.title || p('architectureTitle')} alt>
            <FlowDiagram flow={content.flow} />
            {/* Sahadan görüntüler (yalnızca görseli olan projelerde) */}
            {content.figure?.images?.length > 0 && (
              <figure className="mt-8 md:mt-10">
                <div className="flex flex-wrap justify-center gap-4 md:gap-6">
                  {content.figure.images.map((image) => (
                    <Image
                      key={image.src}
                      src={image.src}
                      alt={content.figure.caption || content.title}
                      width={image.width}
                      height={image.height}
                      sizes="(min-width: 768px) 460px, 100vw"
                      className="w-auto h-auto max-w-full max-h-[420px] md:max-h-[520px] rounded-2xl border border-slate-200 bg-white"
                    />
                  ))}
                </div>
                {content.figure.caption && (
                  <figcaption className="font-archivo mt-4 text-sm md:text-base leading-relaxed text-slate-600 text-center">
                    {content.figure.caption}
                  </figcaption>
                )}
              </figure>
            )}
          </CenteredSection>
        )}

        {/* İhtiyaç / Problem */}
        <SplitSection eyebrow={p('needEyebrow')} title={p('needTitle')}>
          <Paragraphs items={content.need} />
        </SplitSection>

        {/* Çözüm */}
        <SplitSection eyebrow={p('solutionEyebrow')} title={p('solutionTitle')} alt>
          <Paragraphs items={content.solution} />
        </SplitSection>

        {/* Uygulama detayları: hattaki zorluk, yanlış eşleşmenin engellenmesi, devreye alma */}
        {content.details?.length > 0 && (
          <SplitSection eyebrow={p('detailsEyebrow')} title={p('detailsTitle')}>
            <div className="space-y-8">
              {content.details.map((item) => (
                <div key={item.title}>
                  <h3 className="text-[#0F4D9A] font-black text-xl md:text-2xl leading-tight tracking-tight mb-3">{item.title}</h3>
                  <p className="text-[17px] md:text-lg leading-relaxed text-slate-700 text-pretty">{item.text}</p>
                </div>
              ))}
            </div>
          </SplitSection>
        )}

        {/* Kullanılan teknoloji: etiketler yan yana, altında açıklama */}
        <SplitSection eyebrow={p('techEyebrow')} title={p('techTitle')}>
          <div>
            <ul className="flex flex-wrap gap-2.5">
              {content.tech.map((item) => (
                <li key={item} className="px-4 py-2 rounded-lg border border-slate-200 bg-slate-100 font-archivo text-[15px] leading-6 font-semibold text-slate-800">
                  {item}
                </li>
              ))}
            </ul>
            {content.techNote && (
              <p className="mt-5 text-[17px] md:text-lg leading-relaxed text-slate-700 text-pretty">{content.techNote}</p>
            )}
          </div>
        </SplitSection>

        {/* Entegrasyonlar (yoksa bölüm gösterilmez) */}
        {content.integrations?.length > 0 && (
          <SplitSection eyebrow={p('integrationsEyebrow')} title={p('integrationsTitle')} alt>
            <Paragraphs items={content.integrations} />
          </SplitSection>
        )}

        {/* Kontrol kriterleri: görüntü işleme projelerinde entegrasyon yerine bu bölüm bulunur */}
        {content.criteria?.length > 0 && (
          <SplitSection eyebrow={p('criteriaEyebrow')} title={p('criteriaTitle')} alt>
            <Paragraphs items={content.criteria} />
          </SplitSection>
        )}

        {/* Kazanımlar / Sonuçlar */}
        <SplitSection eyebrow={p('resultsEyebrow')} title={p('resultsTitle')}>
          <div className="px-5 md:px-7 py-3 md:py-4 border border-slate-200 rounded-3xl md:rounded-[32px] bg-white shadow-[0_14px_34px_rgba(15,23,42,0.06)]">
            <ul className="divide-y divide-slate-200">
              {content.results.map((item) => (
                <li key={item} className="flex items-center gap-3 py-4 font-archivo text-base md:text-lg leading-[1.4] font-semibold text-slate-800">
                  <span className="shrink-0 w-3 h-3 rounded-full bg-sky-500" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </SplitSection>

        {/* SSS — yalnızca cevabı olan sorular */}
        {content.faq?.length > 0 && (
          <section className="py-12 md:py-20 px-6 bg-slate-50">
            <div className="container-wide mx-auto">
              <SectionHeading eyebrow={p('faqEyebrow')} title={p('faqTitle')} />
              <div className="px-5 md:px-10 py-1 md:py-2 border border-slate-200 rounded-3xl md:rounded-[32px] bg-white shadow-[0_14px_34px_rgba(15,23,42,0.06)] divide-y divide-slate-200">
                {content.faq.map((item) => (
                  <div key={item.q} className="py-[22px] md:py-7">
                    <h3 className="text-[19px] md:text-[22px] leading-[1.35] font-bold text-slate-900">{item.q}</h3>
                    <p className="mt-2.5 text-[17px] md:text-lg leading-relaxed text-slate-700">{item.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </article>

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

/* ── PropTypes ─────────────────────────────────────────────────────────────── */

Eyebrow.propTypes = { children: PropTypes.node.isRequired };
Paragraphs.propTypes = { items: PropTypes.arrayOf(PropTypes.string).isRequired };

Pill.propTypes = { children: PropTypes.node.isRequired };
SectionHeading.propTypes = { eyebrow: PropTypes.string.isRequired, title: PropTypes.string.isRequired };
SplitSection.propTypes = {
  eyebrow: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  alt: PropTypes.bool,
  children: PropTypes.node.isRequired,
};
CenteredSection.propTypes = {
  eyebrow: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  alt: PropTypes.bool,
  children: PropTypes.node.isRequired,
};

FlowNode.propTypes = {
  title: PropTypes.string.isRequired,
  sub: PropTypes.string,
  desc: PropTypes.string,
  variant: PropTypes.oneOf(['default', 'main', 'decision', 'stop', 'alt', 'note']),
  className: PropTypes.string,
};

FlowArrow.propTypes = { label: PropTypes.string };

FlowDiagram.propTypes = {
  flow: PropTypes.shape({
    steps: PropTypes.arrayOf(PropTypes.object).isRequired,
    title: PropTypes.string,
    band: PropTypes.string,
    caption: PropTypes.string,
  }).isRequired,
};

ProjectDetailClient.propTypes = { projectId: PropTypes.string.isRequired };
