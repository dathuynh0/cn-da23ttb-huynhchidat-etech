import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { Eye, Lock, MoreHorizontal, Pencil, Search, Trash2, Users } from "lucide-react"

import PaginationAdmin from "@/components/admin/PaginationAdmin"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { useUserStore } from "@/stores/useUserStore"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Spinner } from "@/components/ui/spinner"

const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    })

const CustomerManager = () => {
    const users = useUserStore(s => s.users)
    const getAllUser = useUserStore(s => s.getAllUser)
    const userLoading = useUserStore(s => s.userLoading)
    const total = useUserStore(s => s.total)
    const blockUser = useUserStore(s => s.blockUser)

    const [searchParams] = useSearchParams()
    const page = parseInt(searchParams.get('page')) || 1
    const [name, setName] = useState('')

    useEffect(() => {
        getAllUser(page, name)
    }, [page, name])

    if (userLoading) {
        return (
            <div className="min-h-[90%] z-20 flex items-center justify-center">
                <Spinner /> Đang tải dữ liệu...
            </div>
        )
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
                        <BreadcrumbPage>Quản lý khách hàng</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <div className="space-y-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <h1 className="flex items-center gap-2 text-xl font-semibold">
                        <Users className="h-5 w-5" />
                        Quản lý khách hàng
                    </h1>

                    <div className="relative w-full sm:w-72">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Tìm theo họ tên..."
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="pl-8"
                        />
                    </div>
                </div>

                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gray-100">
                                <TableHead className="w-12">#</TableHead>
                                <TableHead>Khách hàng</TableHead>
                                <TableHead>Username</TableHead>
                                <TableHead>Vai trò</TableHead>
                                <TableHead>Trạng thái</TableHead>
                                <TableHead>Ngày tạo</TableHead>
                                <TableHead className="w-16 text-right">Thao tác</TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {users.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={7}
                                        className="h-32 text-center text-muted-foreground"
                                    >
                                        Không tìm thấy khách hàng nào.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                users.map((user, index) => (
                                    <TableRow key={user._id}>
                                        <TableCell className="text-muted-foreground">
                                            {(page - 1) * 20 + index + 1}
                                        </TableCell>

                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-9 w-9">
                                                    <AvatarImage
                                                        src={user.avatar?.publicId ?? undefined}
                                                        alt={user.fullName}
                                                    />
                                                    <AvatarFallback>
                                                        {user?.fullName?.charAt(0).toUpperCase()}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex flex-col">
                                                    <span className="font-medium">{user.fullName}</span>
                                                    <span className="text-xs text-muted-foreground">
                                                        {user.email}
                                                    </span>
                                                </div>
                                            </div>
                                        </TableCell>

                                        <TableCell>{user.username}</TableCell>

                                        <TableCell>
                                            <Badge
                                                variant={"secondary"}
                                            >
                                                Khách hàng
                                            </Badge>
                                        </TableCell>

                                        <TableCell>
                                            <Badge
                                                variant={user.status === "active" ? "default" : "destructive"}
                                                className={
                                                    user.status === "active"
                                                        && "bg-green-600 hover:bg-green-600/90"
                                                }
                                            >
                                                {user.status === "active" ? "Hoạt động" : "Đang khóa"}
                                            </Badge>
                                        </TableCell>

                                        <TableCell>{formatDate(user.createdAt)}</TableCell>

                                        <TableCell className="text-right">
                                             <AlertDialog>
                                                <AlertDialogTrigger render={<Button size={'icon'} variant="destructive" title="Khóa tài khoản"><Lock/></Button>} />
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Bạn có chắc chắn khóa đăng nhập {user.fullName}</AlertDialogTitle>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => blockUser(user._id)}>Khóa</AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                                </AlertDialog>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>

                {total > 1 && <PaginationAdmin currentPage={page} totalPage={total} />}
            </div>
        </section>
    )
}

export default CustomerManager