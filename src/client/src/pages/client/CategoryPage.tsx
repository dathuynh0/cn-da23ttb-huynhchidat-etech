import CategoryFilter from "@/components/client/CategoryFilter"
import CategoryPageContent from "@/components/client/CategoryPageContent"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { useCategoryStore } from "@/stores/useCategoryStore"
import { useProductStore } from "@/stores/useProductStore"
import { Loader2, SlidersHorizontal } from "lucide-react"
import { useEffect, useState } from "react"
import { useParams, useSearchParams } from "react-router-dom"


const CategoryPage = () => {
    const { slug } = useParams()
    const products = useProductStore(s => s.products)
    const productLoading = useProductStore(s => s.productLoading)
    const getProduct = useProductStore(s => s.getProduct)

    const [openFilter, setOpenFilter] = useState(false)

    const [searchParams, setSearchParams] = useSearchParams()
    const page = Number(searchParams.get('page')) || 1
    const queryString = searchParams.toString() // đổi bất kỳ bộ lọc nào là chuỗi này đổi

    const categories = useCategoryStore(s => s.categories)
    const getCategoriesUser = useCategoryStore(s => s.getCategoriesUser)

    const currentCategory = categories?.find((c) => c.slug === slug)
        ?? categories?.flatMap((c) => c.children ?? []).find((c) => c.slug === slug)

    const parent = currentCategory?.parentId

    useEffect(() => {
        getProduct(slug, Object.fromEntries(new URLSearchParams(queryString)))
    }, [slug, queryString, getProduct])

    useEffect(() => {
        getCategoriesUser()
    }, [getCategoriesUser])

    useEffect(() => {
        document.title = currentCategory?.name ?? 'Danh mục sản phẩm'
    }, [currentCategory?.name])

    return (
        <section className="max-w-[1250px] mx-auto p-4 space-y-4">
            <Breadcrumb>
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/">
                            Trang chủ
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator/>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/collections">
                            Danh mục
                        </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator/>
                    {
                        parent &&
                        <>
                            <BreadcrumbItem>
                                <BreadcrumbLink href={`/collections/${parent.slug}`}>
                                    {parent.name}
                                </BreadcrumbLink>
                            </BreadcrumbItem>
                            <BreadcrumbSeparator/>
                        </>
                    }
                    <BreadcrumbPage>
                        {currentCategory?.name}
                    </BreadcrumbPage>
                </BreadcrumbList>
            </Breadcrumb>

            <div className="grid grid-cols-1 gap-3 lg:grid-cols-10 lg:gap-4">
                <aside className="hidden lg:col-span-2 lg:block">
                    <CategoryFilter/>
                </aside>

                <div className="min-w-0 lg:col-span-8">
                    <div className="mb-3 flex items-center justify-between lg:hidden">
                        <Button variant="outline" size="sm" onClick={() => setOpenFilter(true)}>
                            <SlidersHorizontal className="mr-2 h-4 w-4" />
                            Bộ lọc
                        </Button>
                    </div>

                    {/* Chỉ phần sản phẩm hiện loading, bộ lọc vẫn giữ nguyên */}
                    {productLoading ? (
                        <div className="flex justify-center py-20">
                            <Loader2 className="size-8 animate-spin text-blue-700" />
                        </div>
                    ) : (
                        <CategoryPageContent
                            name={currentCategory?.name}
                            page={page}
                            products={products}
                        />
                    )}
                </div>
            </div>

            <Sheet open={openFilter} onOpenChange={setOpenFilter}>
                <SheetContent side="left" className="w-[85%] max-w-sm overflow-y-auto p-4">
                    <SheetHeader>
                        <SheetTitle>Bộ lọc</SheetTitle>
                    </SheetHeader>
                    <CategoryFilter />
                </SheetContent>
            </Sheet>
        </section>
    )
}

export default CategoryPage