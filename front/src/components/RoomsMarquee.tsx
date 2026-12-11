import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, animate, useMotionValue, useMotionValueEvent } from 'framer-motion';

export interface MarqueeImageItem {
    id: string | number;
    src: string;
    alt: string;
}

interface RoomsMarqueeProps {
    items?: MarqueeImageItem[];
    /** مدة توقف الصورة المتمركزة في المنتصف بالمللي ثانية */
    pauseDuration?: number;
    /** مدة حركة الانتقال بين صورة وأخرى بالثواني */
    transitionDuration?: number;
}

const DEFAULT_MARQUEE_ITEMS: MarqueeImageItem[] = [
    { id: '1', src: '/imgs/marquees/1.jpg', alt: 'صورة 1' },
    { id: '2', src: '/imgs/marquees/2.jpg', alt: 'صورة 2' },
    { id: '3', src: '/imgs/marquees/3.jpg', alt: 'صورة 3' },
    { id: '4', src: '/imgs/marquees/4.jpg', alt: 'صورة 4' },
    { id: '5', src: '/imgs/marquees/5.jpg', alt: 'صورة 5' },
    { id: '6', src: '/imgs/marquees/6.jpg', alt: 'صورة 6' },
    { id: '7', src: '/imgs/marquees/7.jpg', alt: 'صورة 7' },
    { id: '8', src: '/imgs/marquees/8.jpg', alt: 'صورة 8' },
    { id: '9', src: '/imgs/marquees/9.jpg', alt: 'صورة 9' },
    { id: '10', src: '/imgs/marquees/10.jpg', alt: 'صورة 10' },
];

export const RoomsMarquee: React.FC<RoomsMarqueeProps> = ({
    items,
    pauseDuration = 2300,
    transitionDuration = 0.7,
}) => {
    const x = useMotionValue(0);
    const viewportRef = useRef<HTMLDivElement | null>(null);
    const trackRef = useRef<HTMLDivElement | null>(null);

    const [activeIndex, setActiveIndex] = useState<number>(0);
    const [isPaused, setIsPaused] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});
    const [layoutReady, setLayoutReady] = useState(false);

    const sourceItems = items && items.length > 0 ? items : DEFAULT_MARQUEE_ITEMS;

    const validItems = useMemo(() => {
        return sourceItems.filter(
            (item) => Boolean(item.src) && !brokenIds[String(item.id)]
        );
    }, [sourceItems, brokenIds]);

    // نكرر المجموعة 3 مرات لتوفير مساحة كافية للتمركز والحلقة اللانهائية يميناً ويساراً
    const loopedItems = useMemo(() => {
        if (!validItems.length) return [];
        return [...validItems, ...validItems, ...validItems];
    }, [validItems]);

    const getCardCenters = useCallback(() => {
        const track = trackRef.current;
        if (!track) return [];
        const cards = Array.from(track.querySelectorAll<HTMLElement>('[data-marquee-card="true"]'));
        return cards.map((card) => card.offsetLeft + card.offsetWidth / 2);
    }, []);

    // إرجاع قيمة x المطلوبة لتوسيط بطاقة معينة حسب فهرسها داخل loopedItems
    const getCenteredXForCardIndex = useCallback(
        (cardIndex: number) => {
            const viewport = viewportRef.current;
            const centers = getCardCenters();
            if (!viewport || !centers[cardIndex]) return 0;
            const viewportCenter = viewport.clientWidth / 2;
            return viewportCenter - centers[cardIndex];
        },
        [getCardCenters]
    );

    // تحديد البطاقة الأقرب إلى منتصف الشاشة أثناء الحركة أو الوقوف
    const updateClosestActiveCard = useCallback(
        (currentX: number) => {
            const viewport = viewportRef.current;
            const centers = getCardCenters();
            if (!viewport || centers.length === 0 || validItems.length === 0) return;

            const viewportCenter = viewport.clientWidth / 2;
            let closestIdx = 0;
            let minDistance = Infinity;

            centers.forEach((centerInTrack, idx) => {
                const screenCenter = currentX + centerInTrack;
                const dist = Math.abs(screenCenter - viewportCenter);
                if (dist < minDistance) {
                    minDistance = dist;
                    closestIdx = idx;
                }
            });

            setActiveIndex(closestIdx % validItems.length);
        },
        [getCardCenters, validItems.length]
    );

    useMotionValueEvent(x, 'change', (latestX) => {
        updateClosestActiveCard(latestX);
    });

    // ضبط البداية بحيث تكون الصورة الأولى في منتصف المجموعة الوسطى تماماً
    useEffect(() => {
        if (validItems.length === 0) return;

        const syncCenter = () => {
            const middleStartIndex = validItems.length;
            const targetX = getCenteredXForCardIndex(middleStartIndex);
            x.set(targetX);
            setActiveIndex(0);
            setLayoutReady(true);
        };

        const raf = window.requestAnimationFrame(syncCenter);

        const viewport = viewportRef.current;
        const track = trackRef.current;
        if (!viewport || !track) return () => window.cancelAnimationFrame(raf);

        const observer = new ResizeObserver(() => {
            const currentLogicalIndex = activeIndex % validItems.length;
            const targetCardIndex = validItems.length + currentLogicalIndex;
            x.set(getCenteredXForCardIndex(targetCardIndex));
        });

        observer.observe(viewport);
        observer.observe(track);

        return () => {
            window.cancelAnimationFrame(raf);
            observer.disconnect();
        };
    }, [validItems.length, getCenteredXForCardIndex, x]);

    // إيجاد أقرب بطاقة للمنتصف حالياً ثم الانتقال للتي تليها في المنتصف
    const getCurrentCenteredLoopIndex = useCallback(() => {
        const viewport = viewportRef.current;
        const centers = getCardCenters();
        if (!viewport || centers.length === 0) return validItems.length;

        const viewportCenter = viewport.clientWidth / 2;
        const currentX = x.get();

        let bestIdx = validItems.length;
        let minDist = Infinity;

        centers.forEach((centerInTrack, idx) => {
            const dist = Math.abs(currentX + centerInTrack - viewportCenter);
            if (dist < minDist) {
                minDist = dist;
                bestIdx = idx;
            }
        });

        return bestIdx;
    }, [getCardCenters, validItems.length, x]);

    useEffect(() => {
        if (!layoutReady || isPaused || isDragging || validItems.length === 0) {
            return;
        }

        let isCancelled = false;
        let activeAnimation: ReturnType<typeof animate> | null = null;

        const scheduleNextCenterStep = () => {
            return window.setTimeout(() => {
                if (isCancelled) return;

                let currentLoopIdx = getCurrentCenteredLoopIndex();

                // إذا وصلنا إلى الثلث الأخير، نُعيد ضبط المؤشر إلى النسخة المقابلة في الثلث الأوسط دون حركة مرئية
                if (currentLoopIdx >= validItems.length * 2) {
                    const logicalIdx = currentLoopIdx % validItems.length;
                    currentLoopIdx = validItems.length + logicalIdx;
                    x.set(getCenteredXForCardIndex(currentLoopIdx));
                }

                const nextLoopIdx = currentLoopIdx + 1;
                const nextTargetX = getCenteredXForCardIndex(nextLoopIdx);

                activeAnimation = animate(x, nextTargetX, {
                    duration: transitionDuration,
                    ease: [0.22, 1, 0.36, 1],
                    onComplete: () => {
                        if (isCancelled) return;

                        // بعد اكتمال الانتقال، إن كنا في الثلث الأخير نرجع بصمت للثلث الأوسط للوقوف التالي
                        const settledIdx = getCurrentCenteredLoopIndex();
                        if (settledIdx >= validItems.length * 2) {
                            const logicalIdx = settledIdx % validItems.length;
                            const middleIdx = validItems.length + logicalIdx;
                            x.set(getCenteredXForCardIndex(middleIdx));
                        }

                        timerId = scheduleNextCenterStep();
                    },
                });
            }, pauseDuration);
        };

        let timerId = scheduleNextCenterStep();

        return () => {
            isCancelled = true;
            window.clearTimeout(timerId);
            activeAnimation?.stop();
        };
    }, [
        layoutReady,
        isPaused,
        isDragging,
        validItems.length,
        pauseDuration,
        transitionDuration,
        getCurrentCenteredLoopIndex,
        getCenteredXForCardIndex,
        x,
    ]);

    const handleDragStart = () => {
        setIsDragging(true);
    };

    const handleDragEnd = () => {
        if (validItems.length === 0) {
            setIsDragging(false);
            return;
        }

        // عند إفلات السحب، نُثبّت أقرب صورة على المنتصف تماماً
        let closestIdx = getCurrentCenteredLoopIndex();
        if (closestIdx < validItems.length) {
            closestIdx += validItems.length;
        } else if (closestIdx >= validItems.length * 2) {
            closestIdx -= validItems.length;
        }

        const snappedX = getCenteredXForCardIndex(closestIdx);
        animate(x, snappedX, {
            duration: 0.35,
            ease: [0.22, 1, 0.36, 1],
        });
        setIsDragging(false);
    };

    if (!validItems.length) return null;

    return (
        <div
            ref={viewportRef}
            dir="ltr"
            className="relative w-full overflow-hidden mb-12 py-4 select-none"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            {/* تدرج جانبي يبرز الصورة المتمركزة في المنتصف */}
            <div className="pointer-events-none absolute inset-y-0 left-0 w-10 md:w-28 z-10 bg-gradient-to-r from-silk-cream/85 via-silk-cream/35 to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-10 md:w-28 z-10 bg-gradient-to-l from-silk-cream/85 via-silk-cream/35 to-transparent" />

            <motion.div
                ref={trackRef}
                style={{ x }}
                drag="x"
                dragElastic={0.08}
                dragMomentum={false}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                className="flex w-max items-center gap-5 cursor-grab active:cursor-grabbing"
            >
                {loopedItems.map((item, idx) => {
                    const isFocused = (idx % validItems.length) === activeIndex;

                    return (
                        <div
                            key={`${item.id}-${idx}`}
                            data-marquee-card="true"
                            dir="rtl"
                            className={`relative w-64 sm:w-72 md:w-80 h-70 md:h-70 shrink-0 rounded-xl overflow-hidden border transition-all duration-500 ${isFocused
                                    ? 'scale-105 opacity-100 z-10 border-silk-sand shadow-lg ring-2 ring-silk-sand/50'
                                    : 'scale-95 opacity-70 border-silk-sand/40 shadow-sm'
                                } bg-[#49392a]`}
                        >
                            <img
                                src={item.src}
                                alt={item.alt}
                                draggable={false}
                                className="w-full h-full object-cover"
                                onError={() => {
                                    setBrokenIds((prev) => ({
                                        ...prev,
                                        [String(item.id)]: true,
                                    }));
                                }}
                            />
                        </div>
                    );
                })}
            </motion.div>
        </div>
    );
};

export default RoomsMarquee;