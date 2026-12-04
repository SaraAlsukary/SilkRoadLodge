import React, { useMemo, useRef, useState } from 'react';
import { motion, useAnimationFrame, useMotionValue } from 'framer-motion';

export interface MarqueeImageItem {
    id: string | number;
    src: string;
    alt: string;
}

interface RoomsMarqueeProps {
    items?: MarqueeImageItem[];
    /** سرعة الحركة بالبكسل في الثانية (قيمة مقبولة وهادئة: 28 - 45) */
    speed?: number;
}

const DEFAULT_MARQUEE_ITEMS: MarqueeImageItem[] = [
    { id: '1', src: '/imgs/marquees/1.JPG', alt: 'صورة 1' },
    { id: '2', src: '/imgs/marquees/2.JPG', alt: 'صورة 2' },
    { id: '3', src: '/imgs/marquees/3.PNG', alt: 'صورة 3' },
    { id: '4', src: '/imgs/marquees/4.PNG', alt: 'صورة 4' },
    { id: '5', src: '/imgs/marquees/5.PNG', alt: 'صورة 5' },
    { id: '6', src: '/imgs/marquees/6.jpg', alt: 'صورة 6' },
    { id: '7', src: '/imgs/marquees/7.jpg', alt: 'صورة 7' },
    { id: '8', src: '/imgs/marquees/8.jpg', alt: 'صورة 8' },
    { id: '9', src: '/imgs/marquees/9.jpg', alt: 'صورة 9' },
    { id: '10', src: '/imgs/marquees/10.jpg', alt: 'صورة 10' },
];

export const RoomsMarquee: React.FC<RoomsMarqueeProps> = ({
    items,
    speed = 32,
}) => {
    const x = useMotionValue(0);
    const trackRef = useRef<HTMLDivElement | null>(null);
    const [isPaused, setIsPaused] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});

    // نستخدم items الممررة إن وُجدت، وإلا نعتمد على الصور المعرفة داخل المكوّن مباشرة
    const sourceItems = items && items.length > 0 ? items : DEFAULT_MARQUEE_ITEMS;

    const validItems = useMemo(() => {
        return sourceItems.filter(
            (item) => Boolean(item.src) && !brokenIds[String(item.id)]
        );
    }, [sourceItems, brokenIds]);

    // نكرر العناصر مرتين لإنشاء حلقة لا نهائية سلسة بدون فجوة
    const loopedItems = useMemo(() => {
        if (!validItems.length) return [];
        return [...validItems, ...validItems];
    }, [validItems]);

    // ضبط التمرير الدائري عندما يسحب المستخدم أو تتحرك العناصر
    const wrapPosition = (currentX: number, halfWidth: number) => {
        if (halfWidth <= 0) return currentX;
        let next = currentX;
        while (next <= -halfWidth) {
            next += halfWidth;
        }
        while (next > 0) {
            next -= halfWidth;
        }
        return next;
    };

    useAnimationFrame((_, delta) => {
        if (!trackRef.current || isPaused || isDragging || validItems.length === 0) {
            return;
        }

        // نصف عرض المسار المكرر يمثل عرض مجموعة واحدة كاملة من الصور
        const halfWidth = trackRef.current.scrollWidth / 2;
        if (halfWidth <= 0) return;

        // التحرك من اليمين إلى اليسار يعني نقصان قيمة x في الإحداثيات الأفقية
        const moveBy = (speed * delta) / 1000;
        const wrapped = wrapPosition(x.get() - moveBy, halfWidth);
        x.set(wrapped);
    });

    const handleDragStart = () => {
        setIsDragging(true);
    };

    const handleDrag = () => {
        if (!trackRef.current) return;
        const halfWidth = trackRef.current.scrollWidth / 2;
        x.set(wrapPosition(x.get(), halfWidth));
    };

    const handleDragEnd = () => {
        if (!trackRef.current) {
            setIsDragging(false);
            return;
        }
        const halfWidth = trackRef.current.scrollWidth / 2;
        x.set(wrapPosition(x.get(), halfWidth));
        setIsDragging(false);
    };

    if (!validItems.length) return null;

    return (
        <div
            dir="ltr"
            className="relative w-full overflow-hidden mb-12 py-2 select-none"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            {/* تدرج خفيف جداً على الأطراف دون إزعاج */}
            <div className="pointer-events-none absolute inset-y-0 left-0 w-5 md:w-10 z-10 bg-gradient-to-r from-silk-cream/55 to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-5 md:w-10 z-10 bg-gradient-to-l from-silk-cream/55 to-transparent" />

            <motion.div
                ref={trackRef}
                style={{ x }}
                drag="x"
                dragElastic={0.05}
                dragMomentum={false}
                onDragStart={handleDragStart}
                onDrag={handleDrag}
                onDragEnd={handleDragEnd}
                className="flex w-max gap-4 cursor-grab active:cursor-grabbing"
            >
                {loopedItems.map((item, idx) => (
                    <div
                        key={`${item.id}-${idx}`}
                        dir="rtl"
                        className="group relative w-64 sm:w-72 md:w-80 h-70 md:h-70 shrink-0 rounded-xl overflow-hidden border border-silk-sand/60 bg-[#49392a] shadow-sm"
                    >
                        <img
                            src={item.src}
                            alt={item.alt}
                            draggable={false}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            onError={() => {
                                setBrokenIds((prev) => ({
                                    ...prev,
                                    [String(item.id)]: true,
                                }));
                            }}
                        />
                    </div>
                ))}
            </motion.div>
        </div>
    );
};

export default RoomsMarquee;