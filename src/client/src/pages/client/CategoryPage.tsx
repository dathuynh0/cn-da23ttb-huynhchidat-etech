import CategoryFilter, { type PriceRange } from "@/components/client/CategoryFilter"
import CategoryPageContent from "@/components/client/CategoryPageContent"
import CategoryPageLoading from "@/components/client/CategoryPageLoading"
import ClientPagination from "@/components/client/ClientPagination"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { useCategoryStore } from "@/stores/useCategoryStore"
import { useProductStore } from "@/stores/useProductStore"
import type { Category } from "@/types/other"
import { SlidersHorizontal } from "lucide-react"
import { useEffect, useState } from "react"
import { useParams, useSearchParams } from "react-router-dom"


const CategoryPage = () => {
    const { slug } = useParams()
    const products = useProductStore(s => s.products)
    const total = useProductStore(s => s.total)
    const productLoading = useProductStore(s => s.productLoading)
    const getProduct = useProductStore(s => s.getProduct)

    const [openFilter, setOpenFilter] = useState(false)

    const [searchParams, setSearchParams] = useSearchParams()
    const page = Number(searchParams.get('page')) || 1
    const search = searchParams.get('search')
    const minPrice = Number(searchParams.get('minPrice')) || null
    const maxPrice = Number(searchParams.get('maxPrice')) || null

    const categories = useCategoryStore(s => s.categories)
    const getCategoriesUser = useCategoryStore(s => s.getCategoriesUser)

    useEffect(() => {
        getProduct(slug, page, minPrice, maxPrice, search)
    }, [slug, page, minPrice, maxPrice, search]) 

    useEffect(() => {
        getCategoriesUser()
        document.title = `${currentCategory?.name ?? 'Danh mục sản phẩm'}` 
    }, [])

    const handleChangePage = (newPage: number) => {
        setSearchParams(pre => {
            pre.set('page', String(newPage))

            return pre
        })

        window.scrollTo({ top: 0, 'behavior': 'smooth' })
    }

    const currentCategory = categories?.find((c) => c.slug === slug) 
    ?? categories?.flatMap((c) => c.children ?? []).find((c) => c.slug === slug)

    const parent = currentCategory?.parentId

    const handleFilterChange = ({ min, max }: PriceRange) => {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            next.set("minPrice", String(min))
            next.set("maxPrice", String(max))

            next.delete("page"); // đổi bộ lọc thì quay về trang 1
            return next;
        });
    }
    

    if (productLoading) {
        return <CategoryPageLoading/>
    }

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
                    <BreadcrumbLink href="/collections">
                        Danh mục
                    </BreadcrumbLink>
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
                    <CategoryFilter
                        minPrice={minPrice}
                        maxPrice={maxPrice}
                        onChange={handleFilterChange}
                    />
                </aside>

                <div className="min-w-0 lg:col-span-8">
                    <div className="mb-3 flex items-center justify-between lg:hidden">
                        <Button variant="outline" size="sm" onClick={() => setOpenFilter(true)}>
                            <SlidersHorizontal className="mr-2 h-4 w-4" />
                            Bộ lọc
                        </Button>
                    </div>

                    <CategoryPageContent
                        name={currentCategory?.name}
                        page={page}
                        products={products}
                    />

                    {total > 1 && (
                        <div className="mt-6 flex justify-center">
                            <ClientPagination
                                currentPage={page}
                                totalPage={total}
                                onChange={handleChangePage}
                            />
                        </div>
                    )}
                </div>
            </div>

            <Sheet open={openFilter} onOpenChange={setOpenFilter}>
                <SheetContent side="left" className="w-[85%] max-w-sm overflow-y-auto p-4">
                    <SheetHeader>
                        <SheetTitle>Bộ lọc</SheetTitle>
                    </SheetHeader>
                    <CategoryFilter
                        minPrice={minPrice}
                        maxPrice={maxPrice}
                        onChange={(...args) => {
                            handleFilterChange(...args)
                            setOpenFilter(false)
                        }}
                    />
                </SheetContent>
            </Sheet>
        </section>
    )
}

export default CategoryPage