/**
 * Form gönderiminin kaynağı (reklam / kampanya / organik / yönlendiren site / doğrudan) — tüm sitelerde aynı dosya.
 *
 * Tarayıcı tarafı: ziyaretçi siteye ilk girdiğinde adresteki parametreler ve referrer okunur, sekme oturumu
 * boyunca sessionStorage'da tutulur (Next.js sayfa geçişlerinde adres parametreleri kaybolduğu için).
 * Sunucu tarafı: formla gelen değer beyaz listeyle temizlenir (normalizeLeadSource) ve e-postaya yazılır.
 *
 * Gizlilik: gclid/gbraid/wbraid DEĞERİ saklanmaz ve gönderilmez; yalnız "reklam tıklaması var mı" bilgisi tutulur.
 * Referrer'dan yalnız alan adı, giriş sayfasından yalnız yol alınır (sorgu dizesi atılır).
 */

const STORAGE_KEY = 'lead_source';
const AD_CLICK_PARAMS = ['gclid', 'gbraid', 'wbraid', 'gad_source'];
const UTM_KEYS = ['source', 'medium', 'campaign', 'term', 'content'];
const SEARCH_ENGINES = /(^|\.)(google|bing|yandex|duckduckgo|yahoo|baidu|ecosia|qwant|search\.brave)\.[a-z.]+$/i;

// Siskon grubunun kendi siteleri: buradan gelen ziyaret "başka site" değil, "grup sitesi" sayılır.
const GROUP_SITES = /(^|\.)(siskon\.com\.tr|siskon\.ro|onsuite\.com\.tr|onsuite\.ro|izlenebilirlik\.com\.tr|traceability\.com\.tr|traceability\.ro)$/i;
const IP_HOST = /^\d{1,3}(\.\d{1,3}){3}$/;

const stripWww = (host) => String(host || '').toLowerCase().replace(/^www\./, '');

function readStored() {
  try {
    const raw = globalThis.sessionStorage?.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/** Sayfa ilk yüklendiğinde bir kez çağrılır (kök layout'taki LeadSourceCapture bileşeni). */
export function captureLeadSource() {
  if (typeof window === 'undefined') return;
  try {
    const params = new URLSearchParams(window.location.search);
    const adClick = AD_CLICK_PARAMS.some((k) => params.get(k));
    // Google Ads otomatik etiketlemesinin eklediği kampanya numarası (kişisel veri değil)
    const adCampaign = (params.get('gad_campaignid') || '').replace(/\D/g, '').slice(0, 20);
    const utm = {};
    for (const k of UTM_KEYS) {
      const v = params.get(`utm_${k}`);
      if (v) utm[k] = v.slice(0, 100);
    }
    const hasUtm = Object.keys(utm).length > 0;

    let ref = '';
    try {
      const refHost = stripWww(new URL(document.referrer).hostname);
      if (refHost && refHost !== stripWww(window.location.hostname)) ref = refHost;
    } catch {
      /* referrer yok */
    }

    const stored = readStored();
    // Reklam / kampanya tıklaması her zaman önceki kaydın yerine geçer; diğer girişler yalnız kayıt yoksa yazılır.
    if (!adClick && !hasUtm && stored) return;

    const value = { adClick, adCampaign, utm, ref, landing: window.location.pathname.slice(0, 200) };
    globalThis.sessionStorage?.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    /* sessionStorage kapalı olabilir: kaynak bilgisi olmadan devam */
  }
}

/** Form gönderiminde istek gövdesine eklenecek değer. */
export function getLeadSource() {
  return readStored() || undefined;
}

const cleanText = (v, max) => String(v ?? '').replace(/[\u0000-\u001F\u007F]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

/** Sunucu: istemciden gelen değeri yalnız bilinen alanlarla ve sınırlı uzunlukla kabul eder. */
export function normalizeLeadSource(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const utm = {};
  for (const k of UTM_KEYS) {
    const v = cleanText(raw.utm?.[k], 100);
    if (v) utm[k] = v;
  }
  const ref = /^[a-z0-9.-]{1,100}$/i.test(String(raw.ref || '')) ? stripWww(raw.ref) : '';
  const landingRaw = String(raw.landing || '');
  const landing = landingRaw.startsWith('/') ? cleanText(landingRaw.split(/[?#]/)[0], 200) : '';
  const adClick = raw.adClick === true;
  const adCampaign = adClick && /^\d{1,20}$/.test(String(raw.adCampaign || '')) ? String(raw.adCampaign) : '';

  let channel = 'direct';
  if (adClick) channel = 'ads';
  else if (utm.source) channel = 'campaign';
  else if (ref && SEARCH_ENGINES.test(ref)) channel = 'organic';
  else if (ref && GROUP_SITES.test(ref)) channel = 'group';
  // IP adresiyle açılan sayfa (sunucuya doğrudan erişim / iç test) dış kaynak sayılmaz
  else if (ref && !IP_HOST.test(ref)) channel = 'referral';

  return { channel, adClick, adCampaign, utm, ref, landing };
}
