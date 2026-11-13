import { useState } from "react"
import { Link } from "react-router-dom"
import { ChevronDown, HandHelping, Menu, Phone, Search, Truck } from "lucide-react"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "../ui/sheet"
import { useCategoryStore } from "@/stores/useCategoryStore"
import { cn } from "@/lib/utils"

const MobileNav = () => {
    const [open, setOpen] = useState(false)
    const [expandedId, setExpandedId] = useState<string | null>(null)
    const categories = useCategoryStore(s => s.categories)

    const close = () => setOpen(false)

    return (
        <>
            <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                onClick={() => setOpen(true)}
                aria-label="Mở menu"
            >
                <Menu className="h-6 w-6" />
            </Button>

            <Sheet open={open} onOpenChange={setOpen}>
                <SheetContent side="left" className="w-[85%] max-w-sm p-0 flex flex-col">
                    <SheetHeader className="p-4 border-b">
                        <SheetTitle className="text-left font-bold text-xl">E Tech</SheetTitle>
                    </SheetHeader>

                    <div className="flex-1 overflow-y-auto">
                        {/* Tìm kiếm */}
                        <div className="relative p-4">
                            <Input
                                placeholder="Tìm điện thoại, laptop, phụ kiện..."
                                className="pl-10"
                            />
                            <Search className="absolute left-7 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        </div>

                        {/* Danh mục */}
                        <ul className="px-2">
                            {categories.map(category => {
                                const hasChildren = !!category.children?.length
                                const isExpanded = expandedId === category._id

                                return (
                                    <li key={category._id}>
                                        {hasChildren ? (
                                            <>
                                                <Button
                                                    variant={'ghost'}
                                                    type="button"
                                                    onClick={() => setExpandedId(isExpanded ? null : category._id)}
                                                    className="flex w-full items-center justify-between rounded-md px-3 py-3 font-medium hover:bg-slate-100"
                                                >
                                                    {category.name}
                                                    <ChevronDown
                                                        className={cn(
                                                            "h-4 w-4 transition-transform",
                                                            isExpanded && "rotate-180"
                                                        )}
                                                    />
                                                </Button>
                                                {isExpanded && (
                                                    <ul className="ml-3 mb-1 border-l pl-2">
                                                        {category.children.map(child => (
                                                            <li key={child._id}>
                                                                <Link
                                                                    to={`/collections/${child.slug}`}
                                                                    onClick={close}
                                                                    className="block rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                                                                >
                                                                    {child.name}
                                                                </Link>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                )}
                                            </>
                                        ) : (
                                            <Link
                                                to={`/collections/${category.slug}`}
                                                onClick={close}
                                                className="block rounded-md px-3 py-3 font-medium hover:bg-slate-100"
                                            >
                                                {category.name}
                                            </Link>
                                        )}
                                    </li>
                                )
                            })}

                            <li>
                                <Link
                                    to="/posts"
                                    onClick={close}
                                    className="flex items-center gap-2 rounded-md px-3 py-3 font-medium hover:bg-slate-100"
                                >
                                    Tin tức công nghệ
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div className="border-t bg-slate-50 p-4 space-y-3 text-sm">
                        <p className="flex items-center gap-2 font-bold text-blue-900">
                            <Phone className="h-4 w-4" /> Hotline miễn phí 1800.2099
                        </p>
                        <Link to="/#" onClick={close} className="flex items-center gap-2">
                            <HandHelping className="h-4 w-4" /> Chăm sóc khách hàng
                        </Link>
                        <Link to="/account/orders" onClick={close} className="flex items-center gap-2">
                            <Truck className="h-4 w-4" /> Tra cứu đơn hàng
                        </Link>
                    </div>
                </SheetContent>
            </Sheet>
        </>
    )
}

export default MobileNav