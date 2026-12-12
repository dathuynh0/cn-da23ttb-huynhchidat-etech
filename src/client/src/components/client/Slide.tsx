import { useEffect, useMemo, useState } from "react"
import type { ReactNode } from "react"
import { Link } from "react-router-dom"

import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
    type CarouselApi,
} from "../ui/carousel"
import { Skeleton } from "../ui/skeleton"
import { cn } from "@/lib/utils"
import type { Slide } from "@/types/other"

const AUTOPLAY_DELAY = 4000

const HEIGHT_CLASSES =
    "h-[180px] sm:h-[260px] md:h-[350px] lg:h-[420px] xl:h-[500px]"

interface SlidePageProps {
    slides: Slide[]
    loading?: boolean
}

const SlideLink = ({
    href,
    label,
    children,
}: {
    href?: string
    label: string
    children: ReactNode
}) => {
    if (!href) return <>{children}</>

    if (/^https?:\/\//i.test(href)) {
        return (
            <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="block size-full"
            >
                {children}
            </a>
        )
    }

    return (
        <Link to={href} aria-label={label} className="block size-full">
            {children}
        </Link>
    )
}

const SlidePage = ({ slides, loading = false }: SlidePageProps) => {
    const [api, setApi] = useState<CarouselApi>()
    const [current, setCurrent] = useState(0)
    const [paused, setPaused] = useState(false)

    const items = useMemo(
        () =>
            slides
                .filter((slide) => slide.status === "active")
                .sort((a, b) => a.displayOrder - b.displayOrder),
        [slides]
    )

    const hasMultiple = items.length > 1

    // Theo dõi slide đang hiển thị để cập nhật dấu chấm
    useEffect(() => {
        if (!api) return

        const onSelect = () => setCurrent(api.selectedScrollSnap())
        onSelect()
        api.on("select", onSelect)
        api.on("reInit", onSelect)

        return () => {
            api.off("select", onSelect)
            api.off("reInit", onSelect)
        }
    }, [api])

    // Tự chuyển slide, dừng khi rê chuột / focus hoặc khi người dùng tắt hiệu ứng chuyển động
    useEffect(() => {
        if (!api || !hasMultiple || paused) return
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

        const timer = setInterval(() => api.scrollNext(), AUTOPLAY_DELAY)
        return () => clearInterval(timer)
    }, [api, hasMultiple, paused])

    if (loading) {
        return <Skeleton className={cn("w-full rounded-none", HEIGHT_CLASSES)} />
    }

    // Không có slide đang bật thì ẩn luôn khu vực banner
    if (items.length === 0) return null

    return (
        <div
            className="mx-auto w-[1250px]"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
        >
            <Carousel
                setApi={setApi}
                opts={{ loop: hasMultiple }}
                className="group relative w-full"
                aria-label="Banner quảng cáo"
            >
                <CarouselContent className="ml-0">
                    {items.map((slide, index) => (
                        <CarouselItem key={slide._id} className="pl-0">
                            <div
                                className={cn(
                                    "relative w-full overflow-hidden bg-muted",
                                    HEIGHT_CLASSES
                                )}
                            >
                                <SlideLink href={slide.link} label={slide.title}>
                                    <img
                                        src={slide.image.url}
                                        alt={slide.title}
                                        loading={index === 0 ? "eager" : "lazy"}
                                        draggable={false}
                                        className="absolute inset-0 size-full object-cover object-center"
                                    />
                                </SlideLink>
                            </div>
                        </CarouselItem>
                    ))}
                </CarouselContent>

                {hasMultiple && (
                    <>
                        <CarouselPrevious className="left-4 border-0 bg-white/80 opacity-0 backdrop-blur transition hover:bg-white focus-visible:opacity-100 group-hover:opacity-100" />
                        <CarouselNext className="right-4 border-0 bg-white/80 opacity-0 backdrop-blur transition hover:bg-white focus-visible:opacity-100 group-hover:opacity-100" />

                        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
                            {items.map((slide, i) => (
                                <button
                                    key={slide._id}
                                    type="button"
                                    onClick={() => api?.scrollTo(i)}
                                    aria-label={`Đến slide ${i + 1}: ${slide.title}`}
                                    aria-current={current === i}
                                    className={cn(
                                        "h-2 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
                                        current === i
                                            ? "w-6 bg-white"
                                            : "w-2 bg-white/50 hover:bg-white/80"
                                    )}
                                />
                            ))}
                        </div>
                    </>
                )}
            </Carousel>
        </div>
    )
}

export default SlidePage