import { ChevronDown, HandHelping, HelpCircle, History, Home, LayoutList, LogOut, Phone, Search, ShoppingCart, Truck, UserCircle2, UserIcon } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { useAuthStore } from "@/stores/useAuthStore"
import { useCategoryStore } from "@/stores/useCategoryStore"
import { useEffect, useState } from "react"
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
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import SearchUI from "./Search"


const Navbar = () => {
    const user = useAuthStore(s => s.user)
    const accessToken = useAuthStore(s => s.accessToken)
    const carts = useCartStore(s => s.carts)
    const getProductFromCart = useCartStore(s => s.getProductFromCart)

    const categories = useCategoryStore(s => s.categories)
    const getCategoriesUser = useCategoryStore(s => s.getCategoriesUser)

    const [openSearch, setOpenSearch] = useState(false)

    useEffect(() => {
        getCategoriesUser()
    }, [])

    useEffect(() => {
        if (accessToken) getProductFromCart()
    }, [user])

    const cart = JSON.parse(localStorage.getItem('cart')) ?? []

    const cartCount = accessToken ? carts?.items?.length : cart.length ?? 0
    
    return (
        <header className="sticky top-0 left-0 right-0 z-50">
            <div className="hidden bg-blue-900 text-xs text-white/90 md:block">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5">
                    <p className="flex items-center gap-2 font-semibold">
                        <Phone className="h-3.5 w-3.5" />
                        Hotline miễn phí 0337937146
                    </p>
                    <div className="flex items-center gap-4">
                        <Link to="/#" className="flex items-center gap-1.5 hover:text-white">
                            <HandHelping className="h-3.5 w-3.5" />
                            Chăm sóc khách hàng
                        </Link>
                        <span className="h-3 w-px bg-white/30" />
                        <Link to="/account/orders" className="flex items-center gap-1.5 hover:text-white">
                            <Truck className="h-3.5 w-3.5" />
                            Tra cứu đơn hàng
                        </Link>
                    </div>
                </div>
            </div>

            {
                openSearch ? ( <SearchUI onClose={() => setOpenSearch(false)}/> ) : (
                    <nav className="border-b bg-white/90 shadow-sm backdrop-blur">
                        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
                            <MobileNav />

                            <Link to="/" className="flex shrink-0 items-center gap-2">
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-900 text-sm font-bold text-white">
                                    E
                                </span>
                                <span className="text-xl font-bold tracking-tight text-blue-900">Tech</span>
                            </Link>

                            <NavigationMenu className="hidden flex-1 justify-center md:flex">
                                <NavigationMenuList>
                                    {categories.map((category) => (
                                        <NavigationMenuItem key={category._id}>
                                            {category.children?.length ? (
                                                <>
                                                    <NavigationMenuTrigger>{category.name}</NavigationMenuTrigger>
                                                    <NavigationMenuContent>
                                                        <ul className="grid w-[420px] grid-cols-2 gap-2 p-2">
                                                            {category.children.map((child) => (
                                                                <li key={child._id}>
                                                                    <NavigationMenuLink
                                                                        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                                                                        render={<Link to={`/collections/${child.slug}`} />}
                                                                        className="flex-row items-center gap-3 rounded-lg p-2 transition-colors hover:bg-accent hover:text-accent-foreground"
                                                                    >
                                                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md">
                                                                            <img
                                                                                src={child.image.url}
                                                                                alt={child.name}
                                                                                className="h-full w-full object-cover p-1"
                                                                            />
                                                                        </div>
                                                                        <span className="line-clamp-2 text-sm font-medium leading-tight">
                                                                            {child.name}
                                                                        </span>
                                                                    </NavigationMenuLink>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </NavigationMenuContent>
                                                </>
                                            ) : (
                                                <NavigationMenuLink
                                                    className={navigationMenuTriggerStyle()}
                                                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                                                    render={<Link to={`/collections/${category.slug}`} />}
                                                >
                                                    {category.name}
                                                </NavigationMenuLink>
                                            )}
                                        </NavigationMenuItem>
                                    ))}

                                    <NavigationMenuItem>
                                        <NavigationMenuLink
                                            onClick={() => window.scrollTo({ top: 0, 'behavior': 'smooth' })}
                                            className={navigationMenuTriggerStyle()}
                                            render={<Link to="/blog" />}
                                        >
                                            Tin tức công nghệ
                                        </NavigationMenuLink>
                                    </NavigationMenuItem>
                                </NavigationMenuList>
                            </NavigationMenu>

                            <div className="ml-auto flex items-center gap-1 md:ml-0 md:gap-2">
                                <Button 
                                    type="button" 
                                    variant="ghost" 
                                    size="icon" 
                                    title="Tìm kiếm" 
                                    aria-label="Tìm kiếm"
                                    onClick={() => setOpenSearch(true)}
                                >
                                    <Search className="h-5 w-5" />
                                </Button>

                                <Link
                                    onClick={() => window.scrollTo({ top: 0, 'behavior': 'smooth' })}
                                    to="/carts"
                                    title="Giỏ hàng"
                                    aria-label={`Giỏ hàng, ${cartCount} sản phẩm`}
                                    className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'relative')}
                                >
                                    <ShoppingCart className="h-5 w-5" />
                                    {cartCount > 0 && (
                                        <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white">
                                            {cartCount > 99 ? '99+' : cartCount}
                                        </span>
                                    )}
                                </Link>

                                {user ? (
                                    <InforUser />
                                ) : (
                                    <Link
                                        to="/login"
                                        aria-label="Đăng nhập"
                                        className={cn(
                                            buttonVariants({ variant: 'default' }),
                                            'gap-2 bg-blue-900 font-semibold text-white hover:bg-blue-800'
                                        )}
                                    >
                                        <UserCircle2 className="h-5 w-5" />
                                        <span className="hidden md:inline">Đăng nhập</span>
                                    </Link>
                                )}
                            </div>
                        </div>
                    </nav>
                )
            }
        </header>
    )
}

export default Navbar