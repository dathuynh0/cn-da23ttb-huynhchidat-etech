import { Link } from "react-router-dom"
import { useEffect } from "react"
import { Headset, RefreshCw, ShieldCheck, Truck, type LucideIcon } from "lucide-react"
import { useCategoryStore } from "@/stores/useCategoryStore"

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

const Category = () => {
    const categories = useCategoryStore(s => s.categories)
    const getCategoriesUser = useCategoryStore(s => s.getCategoriesUser)

    useEffect(() => {
        if (!categories.length) getCategoriesUser()
    }, [])

    return (
        <section className="mx-auto max-w-[1250px] space-y-8 px-4 py-6">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {benefits.map(item => (
                    <BenefitCard key={item.title} {...item} />
                ))}
            </div>

            <div>
                <h2 className="mb-4 text-xl font-bold md:text-2xl">Danh mục sản phẩm</h2>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                    {categories.map(category => (
                        <Link
                            key={category._id}
                            to={`/${category.slug}`}
                            className="group flex flex-col items-center gap-3 rounded-xl border bg-white p-4 text-center shadow-sm transition hover:border-blue-500 hover:shadow-md"
                        >
                            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                                {category.image ? (
                                    <img
                                        src={category.image.url}
                                        alt={category.name}
                                        loading="lazy"
                                        className="h-full w-full object-contain transition-transform"
                                    />
                                ) : (
                                    <span className="text-2xl font-bold text-slate-400">
                                        {category.name.charAt(0)}
                                    </span>
                                )}
                            </div>
                            <span className="text-sm font-medium group-hover:text-blue-700">
                                {category.name}
                            </span>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default Category