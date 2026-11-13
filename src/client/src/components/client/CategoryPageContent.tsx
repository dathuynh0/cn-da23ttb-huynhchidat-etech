import type { Product } from "@/types/other";
import { NativeSelect, NativeSelectOption } from '../ui/native-select'
import { useMemo, useState } from "react";
import { ProductCard } from "./ProductList";
import { useProductStore } from "@/stores/useProductStore";
import ClientPagination from "./ClientPagination";
import { useSearchParams } from "react-router-dom";

interface CategoryPageContentProps {
    name: string;
    page: number;
    products: Product[]
}

const getPrice = (p: Product) => Math.min(...p.variants.map((v) => v.salePrice ?? v.price));

const CategoryPageContent = ({ name, page, products }: CategoryPageContentProps) => {
    const total = useProductStore(s => s.total)
    const [searchParams, setSearchParams] = useSearchParams()

    const [filter, setFilter] = useState('new')

    const filterProducts = useMemo(() => {
        const list = [...products]; // copy để không làm thay đổi mảng gốc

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
                    <p className="text-muted-foreground">Chưa có sản phẩm nào trong danh mục này</p>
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