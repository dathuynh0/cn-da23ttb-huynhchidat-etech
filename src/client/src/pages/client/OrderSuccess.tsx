import { Button } from "@/components/ui/button"
import { CheckCircle2 } from "lucide-react"
import { useEffect } from "react"
import { Link } from "react-router-dom"

const OrderSuccess = () => {

    useEffect(() => {
        document.title = 'Đặt hàng thành công'
    }, [])

    return (
        <div className="flex min-h-[80vh] w-full items-center justify-center px-4">
            <section className="w-xl bg-white shadow-lg mx-auto py-8 flex flex-col items-center justify-center h-full">
                <div className="flex flex-col items-center px-6 pb-8 pt-10 text-center">
                    <div className="relative flex h-24 w-24 items-center justify-center">
                        <span className="absolute inset-0 animate-ping rounded-full bg-blue-200/60 [animation-duration:2s]" />
                        <span className="absolute inset-2 rounded-full bg-blue-100" />
                        <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-blue-700 shadow-lg shadow-blue-700/30">
                            <CheckCircle2 className="h-9 w-9 text-white" strokeWidth={2.25} />
                        </span>
                    </div>
                    <h1 className="mt-4 text-2xl font-bold md:text-3xl">
                        Đặt hàng thành công!
                    </h1>
                    <p className="mt-2 text-muted-foreground">
                        Đơn hàng dự kiến được giao trong 2–4 ngày làm việc. Bạn có thể theo dõi trạng thái đơn trong mục “Đơn hàng của tôi”.
                    </p>
                </div>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                    <Button asChild variant="outline" size="lg">
                        <Link to="/account/orders">Xem đơn hàng của tôi</Link>
                    </Button>
                    <Button asChild size="lg" variant={'ghost'} className='bg-blue-100 text-blue-900'>
                        <Link to="/">Tiếp tục mua sắm</Link>
                    </Button>
                </div>
            </section>
        </div>
    )
}

export default OrderSuccess