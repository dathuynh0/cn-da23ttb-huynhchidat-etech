import CategoryFilter, { type PriceRange } from "@/components/client/CategoryFilter"
import CategoryPageContent from "@/components/client/CategoryPageContent"
import ClientPagination from "@/components/client/ClientPagination"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { useCategoryStore } from "@/stores/useCategoryStore"
import { useProductStore } from "@/stores/useProductStore"
import { useEffect } from "react"
import { useParams, useSearchParams } from "react-router-dom"

const CategoryPage = () => {
    const { slug } = useParams()
    const products = useProductStore(s => s.products)
    const productLoading = useProductStore(s => s.productLoading)
    const getProduct = useProductStore(s => s.getProduct)

    const [searchParams, setSearchParams] = useSearchParams()
    const page = Number(searchParams.get('page')) || 1
    const minPrice = Number(searchParams.get('minPrice')) || null
    const maxPrice = Number(searchParams.get('maxPrice')) || null

    const categories = useCategoryStore(s => s.categories)
    const getCategoriesUser = useCategoryStore(s => s.getCategoriesUser)

    useEffect(() => {
        getProduct(slug, page, minPrice, maxPrice)
    }, [slug, page, minPrice, maxPrice]) 

    useEffect(() => {
        getCategoriesUser()
    }, [slug])

    const currentCategory = categories?.find((c) => c.slug === slug) 
    ?? categories?.flatMap((c) => c.children ?? []).find((c) => c.slug === slug)


    const handleFilterChange = ({ min, max }: PriceRange) => {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            next.set("minPrice", String(min))
            next.set("maxPrice", String(max))

            next.delete("page"); // đổi bộ lọc thì quay về trang 1
            return next;
        });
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
                    <BreadcrumbLink href="collections">
                        Danh mục
                    </BreadcrumbLink>
                    <BreadcrumbSeparator/>
                    <BreadcrumbPage>
                        {currentCategory?.name}
                    </BreadcrumbPage>
                </BreadcrumbList>
            </Breadcrumb>
            
            <div className="grid grid-cols-10 gap-2">
                <div className="col-span-2">
                    <CategoryFilter minPrice={minPrice} maxPrice={maxPrice} onChange={handleFilterChange}/>
                </div>

                <div className="col-span-8">
                    <CategoryPageContent name={currentCategory?.name} page={page} products={products}/>
                    {/* <ClientPagination currentPage={page} totalPage={total} onChange={handleChangePage}/> */}
                </div>
            </div>
        </section>
    )
}

export default CategoryPage