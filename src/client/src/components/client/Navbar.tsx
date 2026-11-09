import { ChevronDown, HandHelping, HelpCircle, History, Home, LayoutList, LogOut, Phone, Search, ShoppingCart, Truck, UserCircle2, UserIcon } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { useAuthStore } from "@/stores/useAuthStore"
import { useCategoryStore } from "@/stores/useCategoryStore"
import { useEffect } from "react"
import InforUser from "./InforUser"
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
    navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"
import MobileNav from "./MobileNav"
import { useCartStore } from "@/stores/useCartStore"

const Navbar = () => {
    const user = useAuthStore(s => s.user)
    const carts = useCartStore(s => s.carts)
    const getProductFromCart = useCartStore(s => s.getProductFromCart)
    
console.log(carts);

    const categories = useCategoryStore(s => s.categories)
    const getCategoriesUser = useCategoryStore(s => s.getCategoriesUser)

    useEffect(() => {
        getCategoriesUser()
    }, [])

    useEffect(() => {
        if (user) getProductFromCart()
    }, [user])
    
    return (
        <nav className="z-50 sticky top-0 left-0 right-0">
            <div className="hidden p-2 md:flex items-center justify-between text-white/90 text-sm bg-blue-900">
                <p className="font-bold flex items-center gap-2">
                    <Phone className="w-4 h-4"/> Hotline miễn phí 1800.2099
                </p>
                <div className="flex items-center gap-2">
                    <Link
                        to='/#'
                        className="flex items-center gap-2 border-r pr-2"
                    >
                        <HandHelping className="h-4 w-4"/>
                        Chăm sóc khách hàng
                    </Link>
                    <Link
                        to='/#'
                        className="flex items-center gap-2"
                    >
                        <Truck className="w-4 h-4"/>
                        Tra cứu đơn hàng
                    </Link>
                </div>
            </div>

            <div className="bg-slate-100 px-2 md:px-4 py-3 md:py-5 flex items-center justify-between">
                <div className="flex items-center gap-2 md:gap-6">
                    <MobileNav />
                    <Link to='/' className="font-bold text-xl">
                        E Tech
                    </Link>

                    <NavigationMenu className={'hidden md:block'}>
                        <NavigationMenuList>
                            {categories.map(category => (
                                <NavigationMenuItem key={category._id}>
                                    {category.children?.length ? (
                                        <>
                                            <NavigationMenuTrigger>{category.name}</NavigationMenuTrigger>
                                            <NavigationMenuContent>
                                                <ul className="grid w-48 gap-1 p-1">
                                                    {category.children.map(child => (
                                                        <li key={child._id}>
                                                            <NavigationMenuLink
                                                                render={<Link to={`/${child.slug}`} />}
                                                            >
                                                                {child.name}
                                                            </NavigationMenuLink>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </NavigationMenuContent>
                                        </>
                                    ) : (
                                        <NavigationMenuLink
                                            className={navigationMenuTriggerStyle()}
                                            render={<Link to={`/${category.slug}`} />}
                                        >
                                            {category.name}
                                        </NavigationMenuLink>
                                    )}
                                </NavigationMenuItem>
                            ))}
                                <NavigationMenuLink
                                    render={<Link to={'/news'} />}
                                >
                                    Tin tức công nghệ
                                </NavigationMenuLink>
                        </NavigationMenuList>
                    </NavigationMenu>
                </div>

                <div className="flex items-center gap-1 md:gap-3">
                    <div className="relative hidden md:block">
                        <Input
                            placeholder="Nhập tên điện thoại, laptop, phụ kiện,..."
                            className="pl-10 max-w-md"
                        />
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute left-0 top-0 h-full"
                        >
                            <Search className="h-4 w-4" />
                        </Button>
                    </div>

                    <Button
                        asChild
                        size="lg"
                        variant="ghost"
                        className="gap-2 px-3 font-semibold transition-colors hover:bg-blue-500 hover:text-white"
                    >
                        <Link
                            className="flex items-center gap-2"
                            to="/carts"
                            aria-label={`Giỏ hàng, ${carts?.items?.length} sản phẩm`}
                        >
                            <span className="relative inline-flex">
                                <ShoppingCart className="h-5 w-5" />    
                                {carts?.items?.length > 0 && (
                                    <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white">
                                        {carts?.items?.length > 99 ? "99+" : carts?.items?.length}
                                    </span>
                                )}
                            </span>
                            <span className="hidden md:inline">Giỏ hàng</span>
                        </Link>
                    </Button>

                    {user ? (
                        <InforUser />
                    ) : (
                        <Button
                            variant="outline"
                            size="lg"
                            className="font-bold hover:bg-blue-500 hover:text-white px-3"
                            onClick={() => window.location.href = '/login'}
                            aria-label="Đăng nhập"
                        >
                            <UserCircle2 />
                            <span className="hidden md:inline">Đăng nhập</span>
                        </Button>
                    )}
                </div>
            </div>
        </nav>
    )
}

export default Navbar