import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

// قائمة الصور الخاصة بالفندق
const images = [
    "/imgs/1.jpeg",
    "/imgs/2.jpeg",
    "/imgs/3.jpeg",
    "/imgs/4.jpeg",
    "/imgs/5.jpeg",
    "/imgs/6.jpeg",
    "/imgs/7.jpeg",
    "/imgs/8.jpeg",
    "/imgs/9.jpeg",
    "/imgs/10.jpeg",
    "/imgs/11.jpeg",
];

const COMPACT_LANGS = ['es', 'fr', 'de'];

export default function Home() {
    const [index, setIndex] = useState(0);
    const { t, i18n } = useTranslation();
    const activeLang = (i18n.resolvedLanguage || i18n.language || '').toLowerCase();

    const isCompactLang = COMPACT_LANGS.some((code) => activeLang.startsWith(code));
    const isArabic = activeLang.startsWith('ar');
    const isJapanese = activeLang.startsWith('ja');
    const isEnglish = activeLang.startsWith('en');

    // منطق تغيير الصور تلقائياً
    useEffect(() => {
        const timer = setInterval(() => {
            setIndex((prev) => (prev + 1) % images.length);
        }, 6000);
        return () => clearInterval(timer);
    }, []);

    const headingSizeClass = isCompactLang
        ? 'text-xl md:text-4xl'
        : isJapanese
          ? 'text-2xl md:text-5xl'
          : isEnglish
            ? 'text-xl md:text-5xl'
            : 'text-4xl md:text-7xl';

    const paragraphSizeClass = isCompactLang
        ? 'text-sm md:text-lg'
        : isArabic
          ? 'text-2xl md:text-2xl'
          : 'text-base md:text-2xl';

    const buttonSizeClass = isCompactLang
        ? 'text-sm md:text-base'
        : isArabic
          ? 'text-2xl'
          : 'text-base';

    return (
        <section className="relative w-full h-120 md:h-screen overflow-hidden">

            {/* 1. طبقة الصور المتغيرة */}
            <div className="absolute inset-0 z-0">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, scale: 1.05 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.5 }}
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url(${images[index]})` }}
                    />
                </AnimatePresence>
                {/* طبقة التعتيم */}
                <div className="absolute inset-0 bg-silk-dark/80"></div>
            </div>

            {/* 2. طبقة المحتوى (النصوص والزر) */}
            <div className="relative z-10 flex flex-col items-center justify-center h-full text-center text-silk-cream px-4">
                <motion.h1
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.5, duration: 1 }}
                    className={`${headingSizeClass} mb-8 leading-tight`}
                >
                    {t('hero_title_1')} <br />
                    <span className="text-silk-sand">{t('hero_title_2')}</span>
                </motion.h1>

                <motion.p
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.7, duration: 1 }}
                    className={`${paragraphSizeClass} opacity-90 mb-12 max-w-2xl`}
                >
                    {t('hero_desc')}
                </motion.p>

                <NavLink to={'/rooms'}>
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.9, duration: 1 }}
                        className={`group relative px-10 py-4 border cursor-pointer border-silk-sand font-bold text-silk-cream ${buttonSizeClass} transition-all duration-500 overflow-hidden hover:text-silk-dark`}
                    >
                        <span className="relative z-10">{t('hero_btn')}</span>
                        <div className="absolute inset-0 bg-silk-sand transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-right rtl:origin-right ltr:origin-left"></div>
                    </motion.div>
                </NavLink>
            </div>

        </section>
    );
}