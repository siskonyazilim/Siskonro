'use client';

import ReactDOM from 'react-dom';

// İlk ekranda kullanılan yazı tipleri. globals.css'teki @font-face adresleriyle birebir aynı olmalı
// (farklı adres = dosya iki kez indirilir).
const CRITICAL_FONTS = [
  '/fonts/belfast/BelfastGrotesk-SemBdSemExp.woff2', // başlıklar (600)
  '/fonts/belfast/BelfastGrotesk-BoldSemExp.woff2', // başlıklar (700)
  '/fonts/lufga/Lufga-Regular.woff2', // menü / gövde (400)
  '/fonts/lufga/Lufga-SemiBold.woff2', // menü / düğmeler (600)
  '/fonts/Archivo/Archivo-VariableFont_wdth,wght.subset.woff2', // paragraflar
];

/**
 * Yazı tiplerini <head>'e <link rel="preload"> olarak ekler.
 *
 * Neden: @font-face'ler font-display: swap kullanıyor ve dosyalar ancak CSS işlenip metin yerleştirildikten
 * sonra keşfediliyordu. Önbelleksiz açılışta (Ctrl+F5) sayfa önce yedek yazı tipiyle çiziliyor, asıl yazı tipi
 * gelince metin yeniden diziliyordu (titreme / kayma). Önden yükleme bu geçişi ilk çizimden önceye çeker.
 */
export default function FontPreload() {
  for (const href of CRITICAL_FONTS) {
    ReactDOM.preload(href, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
  }
  return null;
}
