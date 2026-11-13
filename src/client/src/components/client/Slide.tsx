import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "../ui/carousel"
// import slide2 from '@/assets/slide2.jpg'
// import slide from '@/assets/slide.jpg'
import { Button } from "../ui/button"
import { useEffect, useState } from "react"
import { cn } from '@/lib/utils'

const slides = ['anh1.jpg', 'anh2.jpg', 'anh3.jpg', 'anh4.jpg']

const Slide = () => {
    const [api, setApi] = useState<CarouselApi>()
    const [current, setCurrent] = useState(0)

    useEffect(() => {
        if (!api) return
        setCurrent(api.selectedScrollSnap())
        api.on('select', () => setCurrent(api.selectedScrollSnap()))

        const interval = setInterval(() => {
            if (api.canScrollNext()) {
                api.scrollNext()
            } else {
                api.scrollTo(0)
            }
        }, 3000)

        return () => {
            clearInterval(interval)
            api.off("select", () => setCurrent(api.selectedScrollSnap()))
        }
    }, [api])

    return (
        <div className="mx-auto w-full">
            <Carousel
                setApi={setApi}
                opts={{ loop: true }}
                className="group relative w-full"
            >
                <CarouselContent className="ml-0">
                    {slides.map((slide, index) => (
                        <CarouselItem key={index} className="pl-0">
                            <div className="
                                relative w-full
                                h-[180px]
                                sm:h-[260px]
                                md:h-[350px]
                                lg:h-[420px]
                                xl:h-[480px]
                                overflow-hidden
                                bg-muted
                            ">
                                <img
                                    src={slide}
                                    alt={`Slide ${index + 1}`}
                                    className="
                                        absolute inset-0
                                        h-full w-full
                                        object-cover
                                        object-center
                                    "
                                />
                            </div>
                        </CarouselItem>
                    ))}
                </CarouselContent>
                <CarouselPrevious className="left-4 border-0 bg-white/80 opacity-0 backdrop-blur transition hover:bg-white group-hover:opacity-100" />
                <CarouselNext className="right-4 border-0 bg-white/80 opacity-0 backdrop-blur transition hover:bg-white group-hover:opacity-100" />

                <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
                    {slides.map((_, i) => (
                        <Button
                            variant={'ghost'}
                            key={i}
                            onClick={() => api?.scrollTo(i)}
                            aria-label={`Đến slide ${i + 1}`}
                            className={cn(
                                'h-2 rounded-full transition-all',
                                current === i ? 'w-6 bg-white' : 'w-2 bg-white/50 hover:bg-white/80'
                            )}
                        />
                    ))}
                </div>
            </Carousel>
        </div>
    )
}

export default Slide