import AnalysisCard from "@/components/admin/AnalysisCard"
import LowStock from "@/components/admin/LowStock"
import OrderStatusChart from "@/components/admin/OrderStatusChart"
import PendingOrdersTable from "@/components/admin/PendingOrderTable"
import RevenueLast6MonthChart from "@/components/admin/RevenueLast6MonthChart"
import { TopCustomersTable } from "@/components/admin/TopCustomer"
import TopProductsChart from "@/components/admin/TopProductChart"
import UnsoldProducts from "@/components/admin/UnsoldProduct"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Spinner } from "@/components/ui/spinner"
import { useAnalysisStore } from "@/stores/useAnalysisStore"
import { useCategoryStore } from "@/stores/useCategoryStore"
import { DollarSign, ShoppingCart, Tag, User } from "lucide-react"
import { useEffect, useState } from "react"

const PERIODS = [
    { value: 'all_time', label: 'Toàn bộ' },
    { value: '1_day', label: '1 ngày' },
    { value: '7_day', label: '7 ngày' },
    { value: '30_day', label: '30 ngày' },
]

const currency = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })

const Cell = ({ className = '', children }) => (
    <div className={`min-w-0 *:h-full *:w-full ${className}`}>{children}</div>
)

const Section = ({ title, action, children }) => (
    <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold">{title}</h2>
            {action}
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">{children}</div>
    </div>
)

const Dashboard = () => {
    const analysis = useAnalysisStore((state) => state.analysis)
    const orderStatus = useAnalysisStore((state) => state.orderStatus)
    const topProducts = useAnalysisStore((state) => state.topProducts)
    const outOfStock = useAnalysisStore((state) => state.outOfStock)
    const lowStock = useAnalysisStore((state) => state.lowStock)
    const pendingOrders = useAnalysisStore((state) => state.pendingOrders)
    const revenueLast6Month = useAnalysisStore((state) => state.revenueLast6Month)
    const analysisLoading = useAnalysisStore((state) => state.analysisLoading)
    const unsoldProducts = useAnalysisStore((state) => state.unsoldProducts)
    const topCustomers = useAnalysisStore((state) => state.topCustomers)
    const { getAnalysis, getOrderStatus, getTopProducts, getLowStock, getPendingOrder, getRevenueLast6Month, getUnsoldProducts, getTopCustomers } = useAnalysisStore()
    const categories = useCategoryStore((state) => state.categories)
    const getCategoriesUser = useCategoryStore((state) => state.getCategoriesUser)
    const [day, setDay] = useState('all_time')

    const [unsoldProductsTotalPages, setUnsoldProductsTotalPages] = useState(0)
    const [unsoldPage, setUnsoldPage] = useState(1)
    const [categoryId, setCategoryId] = useState('')
    const [date, setDate] = useState(30)

    useEffect(() => {
        getAnalysis()
        getOrderStatus()
        getTopProducts()
        getLowStock()
        getPendingOrder()
        getRevenueLast6Month()
        getTopCustomers()
    }, [])

    useEffect(() => {
        getCategoriesUser()
        const fetchUnsoldProducts = async () => {
            const totalPages = await getUnsoldProducts(unsoldPage, date, categoryId)
            setUnsoldProductsTotalPages(totalPages)
        }
        fetchUnsoldProducts()
    }, [unsoldPage, date, categoryId])

    if (analysisLoading) {
        return (
            <div className="min-h-[90%] z-20 flex items-center justify-center gap-2 text-muted-foreground">
                <Spinner /> Đang tải dữ liệu
            </div>
        )
    }

    const stats = analysis?.[day]

    const periodFilter = (
        <div role="group" aria-label="Khoảng thời gian" className="inline-flex rounded-lg border bg-muted p-1">
            {PERIODS.map((period) => (
                <button
                    key={period.value}
                    type="button"
                    aria-pressed={day === period.value}
                    onClick={() => setDay(period.value)}
                    className={`rounded-md px-3 py-1 text-sm transition-colors focus-visible:outline-2 ${
                        day === period.value
                            ? 'bg-background font-medium shadow-sm'
                            : 'text-muted-foreground hover:text-foreground'
                    }`}
                >
                    {period.label}
                </button>
            ))}
        </div>
    )

    return (
        <section className="mx-auto max-w-[1600px] space-y-4 p-4 md:p-6">
            <header className="space-y-2">
                <Breadcrumb>
                    <BreadcrumbList>
                        <BreadcrumbItem>
                            <BreadcrumbLink href="/admin">Quản trị</BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <BreadcrumbPage>Tổng quan</BreadcrumbPage>
                        </BreadcrumbItem>
                    </BreadcrumbList>
                </Breadcrumb>
                <h1 className="text-2xl font-bold tracking-tight">Tổng quan cửa hàng</h1>
            </header>

            <Section action={periodFilter}>
                <Cell className="xl:col-span-3">
                    <AnalysisCard value={currency.format(stats?.revenue ?? 0)} title="Doanh thu" icon={DollarSign} />
                </Cell>
                <Cell className="xl:col-span-3">
                    <AnalysisCard value={stats?.count_orders} title="Đơn hàng" icon={ShoppingCart} />
                </Cell>
                <Cell className="xl:col-span-3">
                    <AnalysisCard value={stats?.count_products} title="Sản phẩm" icon={Tag} />
                </Cell>
                <Cell className="xl:col-span-3">
                    <AnalysisCard value={stats?.count_users} title="Người dùng" icon={User} />
                </Cell>
            </Section>

            <Section title="Kinh doanh">
                <Cell className="xl:col-span-8">
                    <RevenueLast6MonthChart data={revenueLast6Month} />
                </Cell>
                <Cell className="xl:col-span-4">
                    <OrderStatusChart orderStatus={orderStatus} />
                </Cell>
            </Section>

            <Section title="Cần xử lý">
                <Cell className="xl:col-span-7">
                    <PendingOrdersTable pendingOrders={pendingOrders} />
                </Cell>
                <Cell className="xl:col-span-5">
                    <LowStock lowStock={lowStock} outOfStock={outOfStock} />
                </Cell>
            </Section>

            <Section title="Sản phẩm và khách hàng">
                <Cell className="xl:col-span-7">
                    <TopProductsChart topProducts={topProducts} />
                </Cell>
                <Cell className="xl:col-span-5">
                    <TopCustomersTable customers={topCustomers} />
                </Cell>
                <Cell className="xl:col-span-12">
                    <UnsoldProducts
                        unsoldProducts={unsoldProducts}
                        totalPages={unsoldProductsTotalPages}
                        page={unsoldPage}
                        categories={categories}
                        setPage={setUnsoldPage}
                        categoryId={categoryId}
                        setCategoryId={setCategoryId}
                        date={date}
                        setDate={setDate}
                    />
                </Cell>
            </Section>
        </section>
    )
}

export default Dashboard