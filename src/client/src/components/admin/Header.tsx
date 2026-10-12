import type { User } from "@/types/user"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { Bell, ChevronDown, Home, LogOut, Settings, UserIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { useAuthStore } from "@/stores/useAuthStore";
import { useNavigate } from "react-router-dom";

interface HeaderProp {
    user: User;
}

const Header = ({ user }: HeaderProp) => {
    const logout = useAuthStore.getState().logout
    const navigate = useNavigate()

    return (
        <div className="flex items-center">
            <Button
                variant={`outline`}
            >
                <Bell />
            </Button>
            <DropdownMenu>
                <DropdownMenuTrigger
                    className="flex items-center justify-between gap-1 cursor-pointer"
                    render={<Button variant={'ghost'} className={`h-auto hover:bg-gray-100`} />}
                >
                    <div className="flex items-center gap-4 min-w-0">
                        <div className="flex flex-col items-start text-left min-w-0">
                            <p className="text-[#0F172A] truncate font-bold leading-tight">{user.fullName}</p>
                            <p className="text-[12px] text-gray-500 font-medium leading-tight">{user.role === 'admin' && 'Quản trị viên'}</p>
                        </div>
                        <Avatar>
                            <AvatarImage src={user.avatar?.url || 'https://res.cloudinary.com/cej2xyqc/image/upload/v1791794041/avatar-tr%E1%BA%AFng.jpg'} alt={user.fullName} />
                            <AvatarFallback>{user.fullName}</AvatarFallback>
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
                        <DropdownMenuItem onClick={() => navigate("/")}>
                            <Home />
                            Trang chủ
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate("/profile")}>
                            <UserIcon />
                            Hồ sơ cá nhân
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => navigate("/setting")}>
                            <Settings />
                            Cài đặt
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

export default Header