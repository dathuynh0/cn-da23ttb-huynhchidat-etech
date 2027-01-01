import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import { Button } from "../ui/button"
import { useAuthStore } from "@/stores/useAuthStore"
import { useNavigate } from "react-router-dom"
import { ChevronDown, Heart, History, Home, LayoutDashboard, LogOut, ShoppingBag, UserIcon } from "lucide-react"

const InforUser = () => {
    const user = useAuthStore(s => s.user)
    const logout = useAuthStore(s => s.logout)
    
    const navigate = useNavigate()

    return (
        <div className="flex items-center">
            <DropdownMenu>
                <DropdownMenuTrigger
                    className="flex items-center justify-between gap-1 cursor-pointer"
                    render={<Button variant={'ghost'} className={`h-auto hover:bg-gray-100`} />}
                >
                    <div className="flex items-center gap-4 min-w-0">
                        <div className="flex flex-col items-start text-left min-w-0">
                            <p className="text-[#0F172A] truncate font-bold leading-tight">{user.fullName}</p>
                            <p className="text-[12px] text-gray-500 font-medium leading-tight">{user.email && user.email}</p>
                        </div>
                        <Avatar>
                            <AvatarImage src={user.avatar?.url || undefined} alt={user.fullName} />
                            <AvatarFallback className="bg-blue-600 font-semibold text-white">
                                {user?.fullName?.charAt(0).toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                    </div>
                    <ChevronDown className="ml-1 shrink-0" />
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" sideOffset={8} className="min-w-56">
                    <DropdownMenuGroup>
                        <DropdownMenuLabel className="flex flex-col">
                            <span className="truncate font-semibold text-foreground">{user.fullName}</span>
                            <span className="truncate text-xs font-normal text-muted-foreground">
                                {user.email}
                            </span>
                        </DropdownMenuLabel>
                    </DropdownMenuGroup>

                    <DropdownMenuSeparator />

                    <DropdownMenuGroup>
                        {
                            user?.role === 'admin' && (
                                <DropdownMenuItem onClick={() => navigate("/admin")}>
                                    <LayoutDashboard />
                                    Quản trị
                                </DropdownMenuItem>
                            )
                        }
                        <DropdownMenuItem onClick={() => navigate("/")}>
                            <Home />
                            Trang chủ
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate("/account/profile")}>
                            <UserIcon />
                            Tài khoản
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate('/account/favorites')}>
                            <Heart />
                            Sản phẩm yêu thích
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate('/account/orders')}>
                            <ShoppingBag />
                            Đơn hàng
                        </DropdownMenuItem>
                    </DropdownMenuGroup>

                    <DropdownMenuSeparator />

                    <DropdownMenuItem
                        variant="destructive"
                        onClick={() => {
                            logout()
                            navigate('/login')
                        }}
                    >
                        <LogOut />
                        Đăng xuất
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    )
}

export default InforUser