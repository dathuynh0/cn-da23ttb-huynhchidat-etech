import AnalysisCard from "@/components/admin/AnalysisCard"
import LowStock from "@/components/admin/LowStock"
import OrderStatusChart from "@/components/admin/OrderStatusChart"
import PendingOrdersTable from "@/components/admin/PendingOrderTable"
import RevenueLast6MonthChart from "@/components/admin/RevenueLast6MonthChart"
import TopProductsChart from "@/components/admin/TopProductChart"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Spinner } from "@/components/ui/spinner"
import { useAnalysisStore } from "@/stores/useAnalysisStore"
import { Coins, DollarSign, ShoppingCart, Tag, User } from "lucide-react"
import { useEffect, useState } from "react"



const Dashboard = () => {
    const analysis = useAnalysisStore.getState().analysis
    const orderStatus = useAnalysisStore.getState().orderStatus
    const topProducts = useAnalysisStore.getState().topProducts
    const outOfStock = useAnalysisStore.getState().outOfStock
    const lowStock = useAnalysisStore.getState().lowStock
    const pendingOrders = useAnalysisStore.getState().pendingOrders
    const revenueLast6Month = useAnalysisStore.getState().revenueLast6Month
    const analysisLoading = useAnalysisStore.getState().analysisLoading
    const { getAnalysis, getOrderStatus, getTopProducts, getLowStock, getPendingOrder, getRevenueLast6Month } = useAnalysisStore()
    const [day, setDay] = useState('all_time')

    useEffect(() => {
        getAnalysis()
        getOrderStatus()
        getTopProducts()
        getLowStock()
        getPendingOrder()
        getRevenueLast6Month()
    }, [])

    if (analysisLoading) {
        return (
            <div className="min-h-[90%] z-20 flex items-center justify-center">
                <Spinner /> Đang tải dữ liệu
            </div>
        )
    }

    console.log(revenueLast6Month);
    

    return (
        <section className="p-4 space-y-3">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin">Quản trị</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator/>
                    <BreadcrumbItem>
                        <BreadcrumbPage>Tổng quan</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <div className="p-4 bg-gray-100 rounded-lg border space-y-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-lg font-bold">Tổng quan</h1>
                    <NativeSelect value={day} onChange={(e) => setDay(e.target.value)}>
                        <NativeSelectOption value='all_time'>Toàn bộ thời gian</NativeSelectOption>
                        <NativeSelectOption value='1_day'>Trong 1 ngày qua</NativeSelectOption>
                        <NativeSelectOption value='7_day'>Trong 7 ngày qua</NativeSelectOption>
                        <NativeSelectOption value='30_day'>Trong 30 ngày qua</NativeSelectOption>
                    </NativeSelect>
                </div>
                <div className="flex items-center gap-4">
                    <AnalysisCard value={
                            new Intl.NumberFormat('vi-VN', {
                                style: 'currency',
                                currency: 'VND'
                            }).format(analysis?.[day]?.revenue)
                        } title="Doanh thu" icon={DollarSign}/>
                    <AnalysisCard value={analysis?.[day]?.count_orders} title="Đơn hàng" icon={ShoppingCart}/>
                    <AnalysisCard value={analysis?.[day]?.count_products} title="Sản phẩm" icon={Tag}/>
                    <AnalysisCard value={analysis?.[day]?.count_users} title="Người dùng" icon={User}/>
                </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <RevenueLast6MonthChart data={revenueLast6Month}/>
                <OrderStatusChart orderStatus={orderStatus}/>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <TopProductsChart topProducts={topProducts}/>
                <LowStock lowStock={lowStock} outOfStock={outOfStock}/>
            </div>
            
            <PendingOrdersTable pendingOrders={pendingOrders}/>
        </section>
    )
}

export default Dashboard