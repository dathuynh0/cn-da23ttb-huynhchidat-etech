import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarGroupLabel,
    SidebarGroupAction,
    SidebarGroupContent
} from "@/components/ui/sidebar"
import { Award, CalendarClock, FileText, Handshake, LayoutDashboard, Megaphone, Package, ShoppingCart, Store, Tags, Ticket, User2, Users, Warehouse } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu"
import { Label } from "../ui/label"
import { NavLink, useLocation } from "react-router-dom"
import { Button } from "../ui/button"

const items = [
    {
        name: 'Dashboard',
        icon: LayoutDashboard,
        url: '/admin'
    },
    {
        name: 'Banner',
        icon: Megaphone,
        url: '/admin/slides'
    },
    {
        name: 'Danh mục',
        icon: Tags,
        url: '/admin/categories'
    },
    {
        name: 'Nhà cung cấp',
        icon: Handshake,
        url: '/admin/suppliers'
    },
    {
        name: 'Thương hiệu',
        icon: Award,
        url: '/admin/brands'
    },
    {
        name: 'Sản phẩm',
        icon: Package,
        url: '/admin/products'
    },
    {
        name: 'Nhập hàng',
        icon: Warehouse,
        url: '/admin/warehouses'
    },
    {
        name: 'Đơn hàng',
        icon: ShoppingCart,
        url: '/admin/orders'
    },
    {
        name: 'Khách hàng',
        icon: Users,
        url: '/admin/customers'
    },
    {
        name: 'Bài viết',
        icon: FileText,
        url: '/admin/posts'
    },
    {
        name: 'Khuyến mãi',
        icon: Ticket,
        url: '/admin/vouchers'
    },
    {
        name: 'Đặt trước',
        icon: CalendarClock,
        url: '/admin/reservations'
    }
]

export function AppSidebar() {
    const { pathname } = useLocation()
    const isActive = (url: string) => {
        return url === '/admin' ? pathname === '/admin' : pathname.startsWith(url) 
    }

    return (
        <Sidebar>
            {/* header */}
            <SidebarHeader>
                <Label className="mx-auto pt-2 pb-4">
                    <a href="/admin" className="flex  items-center gap-3">
                        <Button
                            variant='ghost'
                            className='text-white bg-[#0284C7] size-10'
                        >
                            <Store />
                        </Button>
                        <div className="space-y-1">
                            <h1 className="font-bold">E-Tech Store Admin</h1>
                            <p className="text-gray-400">Cửa hàng công nghệ</p>
                        </div>
                    </a>
                </Label>
            </SidebarHeader>
            {/* content sidebar */}
            <SidebarContent>
                <SidebarMenu className="space-y-2">
                    {items.map((item) => (
                        <SidebarMenuItem key={item.name}>
                             <SidebarMenuButton
                                isActive={isActive(item.url)}
                             >
                                <item.icon />
                                <NavLink className={'w-full'} to={item.url}>{item.name}</NavLink>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            </SidebarContent>
            {/* footer sidebar */}
        </Sidebar>
    )
}