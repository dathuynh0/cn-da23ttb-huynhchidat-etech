import { Headset, RefreshCw, ShieldCheck, Truck, type LucideIcon } from "lucide-react"

type BenefitCardProps = {
    icon: LucideIcon
    title: string
    description: string
}

const BenefitCard = ({ icon: Icon, title, description }: BenefitCardProps) => {
    return (
        <div className="flex flex-col items-center gap-3 p-4 transition">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-700">
                <Icon className="h-6 w-6" />
            </div>
            <div className="text-center">
                <h3 className="text-sm font-bold md:text-base">{title}</h3>
                <p className="text-xs text-muted-foreground md:text-sm">{description}</p>
            </div>
        </div>
    )
}

const benefits: BenefitCardProps[] = [
    {
        icon: Truck,
        title: "Giao hàng nhanh chóng",
        description: "Nhận hàng trong 2 giờ nội thành, toàn quốc 1-3 ngày",
    },
    {
        icon: RefreshCw,
        title: "Lỗi 1 đổi 1 trong 30 ngày",
        description: "Đổi mới ngay nếu sản phẩm có lỗi từ nhà sản xuất",
    },
    {
        icon: Headset,
        title: "Hỗ trợ nhanh chóng",
        description: "Tư vấn 24/7 qua hotline 1800.2099 và chatbot",
    },
    {
        icon: ShieldCheck,
        title: "Bảo hành chính hãng",
        description: "100% sản phẩm chính hãng, bảo hành đầy đủ",
    },
]

const Benefit = () => {
    return (
        <div className="max-w-[1250px] hidden mx-auto lg:grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map(item => (
                <BenefitCard key={item.title} {...item} />
            ))}
        </div>
    )
}

export default Benefit