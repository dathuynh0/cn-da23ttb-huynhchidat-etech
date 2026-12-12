import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { useCartStore } from "@/stores/useCartStore"
import { Minus, Plus, Trash2 } from "lucide-react"
import EmptyCart from '@/assets/cart-trong.png'
import { useEffect, useMemo, useState } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "cn"
import { Link } from "react-router-dom"
import type { Avatar } from "@/types/user"
import { useAuthStore } from "@/stores/useAuthStore"
import { toast } from "sonner"
import type { Cart, ItemCart } from "@/types/other"


interface ItemSelect {
    productId: string;
    sku: string;
    color: string;
    price: number;
    quantity: number;
    image: Avatar;
    name: string
}

const formatPrice = (n: number) => `${n.toLocaleString('vi-VN')}đ`

const isSame = (a: ItemSelect, b: ItemSelect) =>
    a.productId === b.productId && a.sku === b.sku && a.color === b.color

const Cart = () => {
    const accessToken = useAuthStore(s => s.accessToken)
    const carts = useCartStore(s => s.carts)
    const getProductFromCart = useCartStore(s => s.getProductFromCart)
    const updateQuantity = useCartStore(s => s.updateQuantity)
    const deleteProductFromCart = useCartStore(s => s.deleteProductFromCart)
    const [cartLocalStore, setCartLocalStore] = useState<ItemCart[]>(() => {
        try {
            return JSON.parse(localStorage.getItem('cart') || '[]')
        } catch {
            return []
        }
    })
    const items: ItemCart[] = (accessToken ? carts?.items : cartLocalStore) ?? []
    
    const [selected, setSelected] = useState<ItemSelect[]>([])

    const toSelect = (item: any): ItemSelect => ({
        productId: item.productId?._id,
        sku: item.sku,
        color: item.color,
        price: item.price,
        quantity: item.quantity,
        image: item.productId?.image,
        name: item.productId?.name
    })

    const isItemChecked = (item: ItemSelect) => selected.some(s => isSame(s, item))

    const handleCheckedAll = (checked: boolean) => {
        setSelected(checked ? items.map(toSelect) : [])
    }

    const handleCheckedItem = (item: ItemSelect, checked: boolean) => {
        setSelected(prev =>
            checked
                ? (prev.some(s => isSame(s, item)) ? prev : [...prev, item])
                : prev.filter(s => !isSame(s, item))
        )
    }

    const allSelected = items.length > 0 && selected.length === items.length
    const someSelected = selected.length > 0 && !allSelected

    // Lấy item đầy đủ từ giỏ hàng, nên số lượng luôn mới nhất
    const selectedItems = useMemo(
        () => items.filter(i => isItemChecked(toSelect(i))),
        [items, selected]
    )
    const total = useMemo(
        () => selectedItems.reduce((sum, i) => sum + i.price * i.quantity, 0),
        [selectedItems]
    )

    const handleRemoveLocal = (sku: string, color: string) => {
        setCartLocalStore(prev => {
            const next = prev.filter(c => !(c.sku === sku && c.color === color))
            localStorage.setItem('cart', JSON.stringify(next))
            return next
        })
    }

    useEffect(() => {
        if (accessToken) getProductFromCart()
    }, [accessToken, getProductFromCart])

    useEffect(() => {
        document.title = 'Giỏ hàng'
    }, [])

    return (
        <section className="max-w-[1250px] mx-auto space-y-6 p-4">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/">
                            Trang chủ
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator/>
                    <BreadcrumbItem>
                        <BreadcrumbPage>
                            Giỏ hàng của bạn
                        </BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>

            <div className="grid grid-cols-1 lg:grid-cols-10 gap-4 items-start">
                {/* cột bên trái */}
                <div className="bg-white shadow-md lg:col-span-6 p-4 rounded-lg">
                    {
                        items.length === 0 ?
                        (
                            <Empty>
                                <EmptyHeader>
                                    <EmptyMedia variant="default">
                                        <img src={EmptyCart} alt="Giỏ hàng trống" className="h-35 w-35"/>
                                    </EmptyMedia>
                                    <EmptyTitle>Giỏ hàng của bạn trống</EmptyTitle>
                                    <EmptyDescription>
                                        Hãy tiến hành lựa chọn sản phẩm để mua sắm ngay nhé
                                    </EmptyDescription>
                                </EmptyHeader>
                                <EmptyContent className="flex-row justify-center">
                                    <Link to="/" className="text-muted-foreground hover:underline">Tiếp tục mua sắm</Link>
                                </EmptyContent>
                            </Empty>
                        ) : (
                            <div className="space-y-4">
                                {/* Thanh chọn tất cả */}
                                <div className="flex items-center justify-between border-b pb-3">
                                    <label className="flex cursor-pointer items-center gap-3 font-medium">
                                        <Checkbox
                                            checked={allSelected ? true : someSelected ? "indeterminate" : false}
                                            onCheckedChange={checked => handleCheckedAll(checked === true)}
                                        />
                                        Chọn tất cả ({items.length})
                                    </label>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        disabled={selected.length === 0}
                                        onClick={() => setSelected([])}
                                        className="gap-1 text-red-600 hover:bg-red-50 hover:text-red-700"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                        Xóa đã chọn
                                    </Button>
                                </div>

                                {/* Danh sách item */}
                                <ul className="divide-y">
                                    {items.map(item => {
                                        const product = item.productId
                                        const sel = toSelect(item)
                                        const key = `${sel.productId}|${sel.sku}|${sel.color}`
                                        const variant = product?.variants?.find((v: any) => v.sku === item.sku)
                                        const stock = variant?.attributes?.find((a: any) => a.color === item.color)?.stock ?? 0
                                        const isChecked = isItemChecked(sel)

                                        return (
                                            <li
                                                key={key}
                                                className={cn(
                                                    "flex items-start gap-3 py-4 transition-colors md:gap-4",
                                                    isChecked && "bg-blue-50/50"
                                                )}
                                            >
                                                <Checkbox
                                                    className="my-auto"
                                                    checked={isChecked}
                                                    onCheckedChange={checked => handleCheckedItem(sel, checked === true)}
                                                    aria-label={`Chọn ${product?.name}`}
                                                />

                                                <Link onClick={() => window.scrollTo({ top: 0, 'behavior': 'smooth' })} to={`/products/${product?.slug}`} className="shrink-0">
                                                    <img
                                                        src={product?.image?.url}
                                                        alt={product?.name}
                                                        className="h-15 w-15 rounded-lg border bg-white object-cover md:h-20 md:w-20"
                                                    />
                                                </Link>

                                                <div className="flex min-w-0 flex-1 flex-col">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <Link
                                                            onClick={() => window.scrollTo({ top: 0, 'behavior': 'smooth' })}
                                                            to={`/products/${product?.slug}`}
                                                            className="line-clamp-2 text-sm font-semibold hover:text-blue-600 md:text-base"
                                                        >
                                                            {product?.name}
                                                        </Link>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            title="Xóa sản phẩm"
                                                            onClick={() => {
                                                                if (accessToken) {
                                                                    deleteProductFromCart(item.sku, item.color)
                                                                } else {
                                                                    handleRemoveLocal(item.sku, item.color)
                                                                    toast.success('Xóa sản phẩm khỏi giỏ hàng thành công')
                                                                }
                                                            }}
                                                            className="-mr-2 -mt-2 h-8 w-8 shrink-0 text-muted-foreground hover:bg-red-50 hover:text-red-600"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>

                                                    <p className="text-sm text-muted-foreground">
                                                        {variant?.ram ? `${variant.ram} - ${variant.storage} · ` : ""}
                                                        {item.color}
                                                    </p>

                                                    <div className="flex flex-wrap items-center justify-between">
                                                        <p className="font-bold text-red-600">
                                                            {formatPrice(item.price * item.quantity)}
                                                        </p>

                                                        <div className="flex items-center rounded-lg border">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8"
                                                                disabled={item.quantity <= 1}
                                                                onClick={() => {
                                                                    if (accessToken) {
                                                                        updateQuantity(item.sku, item.color, item.quantity - 1)
                                                                    } else {
                                                                        setCartLocalStore(prev => {
                                                                            const next = prev.map(c =>
                                                                                c.sku === item.sku && c.color === item.color
                                                                                    ? { ...c, quantity: c.quantity - 1 }
                                                                                    : c
                                                                            )
                                                                            localStorage.setItem('cart', JSON.stringify(next))
                                                                            return next
                                                                        })
                                                                    }
                                                                }}
                                                            >
                                                                <Minus className="h-4 w-4" />
                                                            </Button>
                                                            <span className="w-10 text-center text-sm font-medium">{item.quantity}</span>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8"
                                                                disabled={item.quantity >= stock}
                                                                onClick={() => {
                                                                    if (accessToken) {
                                                                        updateQuantity(item.sku, item.color, item.quantity + 1)
                                                                    } else {
                                                                        setCartLocalStore(prev => {
                                                                            const next = prev.map(c =>
                                                                                c.sku === item.sku && c.color === item.color
                                                                                    ? { ...c, quantity: c.quantity + 1 }
                                                                                    : c
                                                                            )
                                                                            localStorage.setItem('cart', JSON.stringify(next))
                                                                            return next
                                                                        })
                                                                    }
                                                                }}
                                                            >
                                                                <Plus className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </li>
                                        )
                                    })}
                                </ul>
                            </div>
                        )
                    }
                </div>

                {/* cột bên phải */}
                <div className="bg-white shadow-md lg:col-span-4 space-y-4 rounded-lg p-4 lg:top-4">
                    <h2 className="text-lg font-bold">Thông tin đơn hàng</h2>

                    <div className="space-y-3 text-sm">
                        <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Sản phẩm đã chọn</span>
                            <span className="font-medium">{selectedItems.length}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-muted-foreground">Tạm tính</span>
                            <span className="font-medium">{formatPrice(total)}</span>
                        </div>
                    </div>

                    <div className="flex items-center justify-between border-t pt-4">
                        <span className="font-semibold">Tổng tiền</span>
                        <span className="text-xl font-bold text-red-600">{formatPrice(total)}</span>
                    </div>

                    <Button
                        size="lg"
                        disabled={selectedItems.length === 0}
                        onClick={() => {
                            window.location.href='/checkout'
                            localStorage.setItem('selected', JSON.stringify(selected))
                        }}
                        className="h-12 w-full rounded-xl bg-blue-800 text-base font-semibold text-white hover:bg-blue-700"
                    >
                        Tiến hành đặt hàng
                    </Button>
                </div>
            </div>
        </section>
    )
}

export default Cart