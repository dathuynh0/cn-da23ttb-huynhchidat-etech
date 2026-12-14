import { useEffect } from "react"
import { useSearchParams } from "react-router-dom"
import { Trash2 } from "lucide-react"
import {
    AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
    AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {
    Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import PaginationAdmin from "@/components/admin/PaginationAdmin"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useReservation } from "@/stores/useReservationStore"

const STATUS_LABELS = {
    pending: "Chờ liên hệ",
    contacted: "Đã liên hệ",
    confirmed: "Đã xác nhận",
    cancelled: "Đã hủy",
}

type Status = keyof typeof STATUS_LABELS

const STATUS_OPTIONS = Object.entries(STATUS_LABELS)

const ReservationManager = () => {
    const reservations = useReservation((s) => s.reservations)
    const total = useReservation((s) => s.total)
    const getReservations = useReservation((s) => s.getReservations)
    const updateReservationStatus = useReservation((s) => s.updateReservationStatus)

    const [searchParams, setSearchParams] = useSearchParams()
    const page = Number(searchParams.get("page")) || 1
    const status = (searchParams.get("status") as Status | null) ?? undefined

    useEffect(() => {
        getReservations(page, status)
    }, [getReservations, page, status])

    const handleFilter = (value: string) => {
        setSearchParams(value === "all" ? { page: "1" } : { page: "1", status: value })
    }

    const handleStatusChange = async (id: string, value: Status) => {
        await updateStatus(id, value)
        getReservations(page, status)
    }

    const handleDelete = async (id: string) => {
        await deleteReservation(id)
        // Xóa đơn cuối cùng của trang thì lùi về trang trước
        if (page > 1 && reservations.length === 1) {
            setSearchParams(status ? { page: String(page - 1), status } : { page: String(page - 1) })
        } else {
            getReservations(page, status)
        }
    }

    return (
        <section className="p-4 space-y-4">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin">Quản trị</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>Đặt sản phẩm</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-lg font-bold">Đơn đặt trước</h1>
                <NativeSelect
                    aria-label="Lọc theo trạng thái"
                    value={status ?? "all"}
                    onChange={(e) => handleFilter(e.target.value)}
                >
                    <NativeSelectOption value="all">Tất cả trạng thái</NativeSelectOption>
                    {STATUS_OPTIONS.map(([value, label]) => (
                        <NativeSelectOption key={value} value={value}>{label}</NativeSelectOption>
                    ))}
                </NativeSelect>
            </div>

            <div className="overflow-x-auto rounded-lg border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Khách hàng</TableHead>
                            <TableHead>Liên hệ</TableHead>
                            <TableHead>Sản phẩm</TableHead>
                            <TableHead>Ghi chú</TableHead>
                            <TableHead>Ngày đặt</TableHead>
                            <TableHead>Trạng thái</TableHead>
                            <TableHead className="text-right">Xóa</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {reservations.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                                    Chưa có đơn đặt trước nào
                                </TableCell>
                            </TableRow>
                        )}
                        {reservations.map((item) => (
                            <TableRow key={item._id}>
                                <TableCell className="font-medium">{item.fullName}</TableCell>
                                <TableCell>
                                    <a href={`tel:${item.phone}`} className="block hover:underline">{item.phone}</a>
                                    <span className="text-muted-foreground">{item.email}</span>
                                </TableCell>
                                <TableCell>
                                    <p>{item.productName}</p>
                                    <p className="text-muted-foreground">
                                        {[item.storage, item.color].filter(Boolean).join(", ")}
                                    </p>
                                </TableCell>
                                <TableCell className="max-w-56 whitespace-normal">{item.note || "Không có"}</TableCell>
                                <TableCell>{new Date(item.createdAt).toLocaleDateString("vi-VN")}</TableCell>
                                <TableCell>
                                    <NativeSelect
                                        aria-label="Trạng thái"
                                        value={item.status}
                                        onChange={(e) => updateReservationStatus(item._id, e.target.value as Status)}
                                    >
                                        {STATUS_OPTIONS.map(([value, label]) => (
                                            <NativeSelectOption key={value} value={value}>{label}</NativeSelectOption>
                                        ))}
                                    </NativeSelect>
                                </TableCell>
                                <TableCell className="text-right">
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button variant="ghost" size="icon" aria-label="Xóa đơn">
                                                <Trash2 className="size-4 text-red-600" />
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>Xóa đơn đặt trước?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    Đơn của {item.fullName} sẽ bị xóa và không thể khôi phục.
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Hủy</AlertDialogCancel>
                                                <AlertDialogAction>
                                                    Xóa
                                                </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            {total > 1 && <PaginationAdmin totalPage={total} currentPage={page} />}
        </section>
    )
}

export default ReservationManager