import PROJECT_DATA from '../../../messages/referencesPage/projects.json';

export const REFERENCE_PROJECTS = PROJECT_DATA.projects;

// Sektör kimliği → referencesPage çeviri anahtarı (Referanslar sekmesindeki filtrelerle aynı adlar)
export const SECTOR_LABEL_KEYS = {
  tutun: 'referencesPage.categoryTobacco',
  otomotiv: 'referencesPage.categoryAutomotive',
  'beyaz-esya': 'referencesPage.categoryWhiteGoods',
  'gida-icecek': 'referencesPage.categoryFood',
  lojistik: 'referencesPage.categoryLogistics',
  elektronik: 'referencesPage.categoryElectronics',
};

/** Adresteki kısa ad hangi dilde yazılmış olursa olsun projeyi bulur. */
export function findProjectBySlug(slug) {
  return REFERENCE_PROJECTS.find((project) => Object.values(project.slugs).includes(slug)) ?? null;
}

/** Projenin geçerli dildeki içeriği (çeviri yoksa Türkçe). */
export function getProjectContent(project, locale) {
  return project[locale] ?? project.tr;
}

/** Projenin dahili (Türkçe) yolu; localizePath ile geçerli dile çevrilir. */
export function getProjectPath(project) {
  return `/referanslar/projeler/${project.slugs.tr}`;
}
