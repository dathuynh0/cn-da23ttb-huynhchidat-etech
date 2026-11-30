import { Link } from "react-router-dom"
import { useEffect } from "react"
import { useCategoryStore } from "@/stores/useCategoryStore"


const Category = () => {
    const categories = useCategoryStore(s => s.categories)
    const getCategoriesUser = useCategoryStore(s => s.getCategoriesUser)

    useEffect(() => {
        if (!categories.length) getCategoriesUser()
    }, [])

    const sliceCat = categories?.slice(0, 6)

    return (
        <section className="mx-auto max-w-[1250px] px-4 py-6">
            <div>
                <h2 className="mb-4 text-xl font-bold md:text-xl">Danh mục sản phẩm</h2>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                    {sliceCat.map(category => (
                        <Link
                            key={category._id}
                            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                            to={`/collections/${category.slug}`}
                            className="group flex flex-col items-center gap-3 rounded-xl border bg-white p-4 text-center shadow-sm transition hover:border-blue-500 hover:shadow-md"
                        >
                            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                                {category.image ? (
                                    <img
                                        src={category.image.url}
                                        alt={category.name}
                                        loading="lazy"
                                        className="h-full w-full object-contain transition-transform"
                                    />
                                ) : (
                                    <span className="text-2xl font-bold text-slate-400">
                                        {category.name.charAt(0)}
                                    </span>
                                )}
                            </div>
                            <span className="text-sm font-medium group-hover:text-blue-700">
                                {category.name}
                            </span>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default Category