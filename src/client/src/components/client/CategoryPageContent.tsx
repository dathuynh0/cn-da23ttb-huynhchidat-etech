import type { Product } from "@/types/other";
import { NativeSelect, NativeSelectOption } from '../ui/native-select'
import { useMemo, useState } from "react";
import { ProductCard } from "./ProductList";
import { useProductStore } from "@/stores/useProductStore";
import ClientPagination from "./ClientPagination";
import { useSearchParams } from "react-router-dom";
import Empty from "@/assets/empty.png";

interface CategoryPageContentProps {
    name: string;
    page: number;
    products: Product[]
}

const getPrice = (p: Product) => Math.min(...p.variants.map((v) => v.salePrice ?? v.price))

const CategoryPageContent = ({ name, page, products }: CategoryPageContentProps) => {
    const total = useProductStore(s => s.total)
    const [searchParams, setSearchParams] = useSearchParams()

    const [filter, setFilter] = useState('new')

    const filterProducts = useMemo(() => {
        const list = [...products];

        switch (filter) {
            case "old":
                return list.sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));
            case "low-to-hight":
                return list.sort((a, b) => getPrice(a) - getPrice(b));
            case "hight-to-low":
                return list.sort((a, b) => getPrice(b) - getPrice(a));
            default: // "new"
                return list.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
        }
    }, [products, filter]);

    const handleChangePage = (newPage: number) => {
        setSearchParams(prev => {
            prev.set('page', String(newPage))

            window.scrollTo({ top: 0, behavior: 'smooth' })
            return prev
        })
    }

    return (
        <section className="bg-white rounded-lg p-4 space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-lg font-bold">{name}</h1>
                <NativeSelect value={filter} onChange={(e) => setFilter(e.target.value)}>
                <NativeSelectOption value="new">Mới nhất</NativeSelectOption>
                <NativeSelectOption value="old">Cũ nhất</NativeSelectOption>
                <NativeSelectOption value="low-to-hight">Giá: Tăng dần</NativeSelectOption>
                <NativeSelectOption value="hight-to-low">Giá: Giảm dần</NativeSelectOption>
            </NativeSelect>
            </div>

            {
                products.length === 0 ? (
                    <div className="col-span-full flex w-full flex-col items-center justify-center gap-3 rounded-2xl px-4 py-10 text-center sm:py-16">
                        <img
                            src={Empty}
                            alt=""
                            className="h-32 w-32 object-contain sm:h-48 sm:w-48"
                        />
                        <h3 className="text-base font-semibold sm:text-lg">
                            Chưa có sản phẩm
                        </h3>
                        <p className="max-w-sm text-sm text-muted-foreground">
                            Không có sản phẩm nào trong danh mục này. Bạn hãy khám phá các sản phẩm khác nhé.
                        </p>
                        <a
                            href="/"
                            className="mt-2 inline-flex h-10 items-center justify-center rounded-xl bg-blue-800 px-6 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                        >
                            Về trang chủ
                        </a>
                    </div>
                ) : (
                    <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                       {
                            filterProducts.map(p => {
                                return (
                                    <li key={p._id}>
                                        <ProductCard product={p}/>
                                    </li>  
                                )
                            })
                       }
                    </ul>
                )
            }

            { total > 1 && <ClientPagination currentPage={page} totalPage={total} onChange={handleChangePage}/> }
        </section>
    )
}

export default CategoryPageContent