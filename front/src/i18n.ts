import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import HttpBackend from 'i18next-http-backend';
import LanguageDetector from 'i18next-browser-languagedetector';

// غيّري هذا الرقم/التاريخ كلما عدّلتِ ملفات الترجمة
const TRANSLATION_VERSION = '2026-11-27-1';

i18n
    .use(HttpBackend)
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        supportedLngs: ['ar', 'en', 'ja', 'es', 'fr', 'zh', 'de'],
        fallbackLng: 'en',
        load: 'currentOnly',
        cleanCode: true,

        detection: {
            order: ['localStorage', 'navigator', 'htmlTag', 'path', 'subdomain'],
            caches: ['localStorage'],
        },

        interpolation: {
            escapeValue: false,
        },

        backend: {
            loadPath: '/locales/{{lng}}/{{ns}}.json',

            // يضيف ?v=... تلقائياً إلى طلبات ملفات الترجمة فقط
            queryStringParams: { v: TRANSLATION_VERSION },

            // يطلب من المتصفح تجاوز الكاش المخزّن لملفات الترجمة
            requestOptions: {
                cache: 'no-store',
            },
        },
    });

export default i18n;