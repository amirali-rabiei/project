export default defineNuxtConfig({
  // رندر سمت مرورگر؛ چون توکن ورود در localStorage است
  ssr: false,
  compatibilityDate: '2025-01-01',
  css: ['~/assets/main.css'],
  runtimeConfig: {
    public: { apiBase: 'https://irancardbackend-84g0sbm4u-amirali-rabieis-projects.vercel.app/api' },
  },
  app: {
    head: {
      title: 'نمونه‌کارت',
      htmlAttrs: { lang: 'fa', dir: 'rtl' },
      link: [
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;700;800&display=swap' },
      ],
    },
  },
})
