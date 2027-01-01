import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useAuthStore } from "@/stores/useAuthStore"
import { cn } from "cn"
import { Heart, KeyRound, ShoppingBag, User } from "lucide-react"
import { useEffect } from "react"
import { Link, Outlet } from "react-router-dom"

const nav = [
    {
        title: 'Thông tin tài khoản',
        icon: <User className="h-5 w-5"/>,
        url: '/account/profile'
    },
    {
        title: 'Đổi mật khẩu',
        icon: <KeyRound className="h-5 w-5"/>,
        url: '/account/change-password'
    },
    {
        title: 'Sản phẩm yêu thích',
        icon: <Heart className="h-5 w-5"/>,
        url: '/account/favorites'
    },
    {
        title: 'Đơn hàng',
        icon: <ShoppingBag className="h-5 w-5"/>,
        url: '/account/orders'
    }
]


const Profile = () => {
    const user = useAuthStore(s => s.user)

    const pathname = window.location.pathname
    // console.log(pathname);

    return (
        <section className="max-w-[1250px] mx-auto grid grid-cols-10 gap-4 lg:py-8">
            {/* side bar */}
            <div className="col-span-3 bg-white shadow-md p-4">
                {
                    user && (
                        <div className="flex gap-4 border-b pb-4">
                            <Avatar>
                                <AvatarImage
                                    src={user?.avatar?.url}
                                    alt={user?.fullName}
                                />
                                <AvatarFallback className="bg-blue-600 text-white">
                                    {user?.fullName?.charAt(0).toUpperCase()}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <h2 className="font-bold text-lg">{user?.fullName}</h2>
                                <p className="text-xs text-muted-foreground">{user?.email}</p>
                            </div>
                        </div>
                    )
                }

                <ul className="pt-4 space-y-2">
                    {
                        nav.map(n => {
                            const isActive = pathname === n.url
                            return (
                                <li key={n.title}>
                                    <a
                                        href={n.url}
                                        className={cn(
                                            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 transition-colors",
                                            "hover:bg-gray-100 hover:text-gray-900",
                                            isActive &&
                                                "bg-blue-50 text-blue-600 border-l-4 border-blue-600 hover:bg-blue-50 hover:text-blue-600"
                                        )}
                                    >
                                        {n.icon} {n.title}
                                    </a>
                                </li>
                            )
                        })
                    }
                </ul>
            </div>

            <div className="col-span-7">
                <Outlet />
            </div>
        </section>
    )
}

export default Profile