import Aura from '@primevue/themes/aura'
import { definePreset } from '@primevue/themes'

// PrimeVue birincil rengi = sarı (onay kutusu, ilerleme çubuğu, seçim düğmesi, sayfalama). Sarı zemin üstünde yazı koyu;
// seçili satır (highlight) açık sarı zemin + koyu sarı yazı.
const PKTakipTheme = definePreset(Aura, {
  semantic: {
    primary: { 50: '#fffbeb', 100: '#fff6d6', 200: '#ffecb0', 300: '#ffe082', 400: '#ffd54a', 500: '#ffc107', 600: '#f5b400', 700: '#b38600', 800: '#7a5b00', 900: '#5c4400', 950: '#3d2d00' },
    colorScheme: {
      light: {
        primary: { color: '{primary.500}', contrastColor: '#0f172a', hoverColor: '{primary.400}', activeColor: '{primary.600}' },
        highlight: { background: '{primary.100}', focusBackground: '{primary.200}', color: '{primary.800}', focusColor: '{primary.900}' }
      }
    }
  }
})

export default defineNuxtConfig({
  compatibilityDate: '2026-09-22',
  devtools: { enabled: true },
  // Oturum localStorage'da tutulduğu için sunucu kullanıcıyı bilemez; panel SPA olarak çalışır.
  ssr: false,
  // Yazı tipi: Inter (sarı-beyaz tasarım). Sekme simgesi: sarı altıgen logo.
  app: {
    head: {
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap' },
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }
      ]
    }
  },
  modules: ['@primevue/nuxt-module'],
  primevue: {
    options: {
      ripple: true,
      inputVariant: 'outlined',
      // Takvim (DatePicker) Türkçe, hafta pazartesi başlar; diğer metinler PrimeVue varsayılanı (birleştirilir).
      locale: {
        dayNames: ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'],
        dayNamesShort: ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'],
        dayNamesMin: ['Pz', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'],
        monthNames: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
        monthNamesShort: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'],
        firstDayOfWeek: 1,
        today: 'Bugün',
        clear: 'Temizle'
      },
      theme: {
        preset: PKTakipTheme,
        options: {
          prefix: 'p',
          darkModeSelector: 'system',
          cssLayer: false
        }
      }
    }
  },
  css: [
    'primeflex/primeflex.css',
    '~/assets/css/main.css'
  ],
  runtimeConfig: {
    public: {
      apiBaseUrl: process.env.NUXT_PUBLIC_API_BASE_URL || 'http://localhost:8000/api'
    }
  }
})
