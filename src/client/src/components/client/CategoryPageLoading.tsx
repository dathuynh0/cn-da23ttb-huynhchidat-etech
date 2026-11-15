import { Skeleton } from "@/components/ui/skeleton";

const ProductCardSkeleton = () => (
    <div className="space-y-3 rounded-lg bg-white p-3 shadow-sm">
        <Skeleton className="aspect-square w-full rounded-md" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-3 w-1/3" />
    </div>
);

const FilterSkeleton = () => (
    <div className="space-y-6 rounded-lg bg-white p-4 shadow-sm">
        <Skeleton className="h-5 w-24" />
        <div className="space-y-3">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-2 w-full rounded-full" />
            <div className="flex justify-between gap-2">
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
            </div>
        </div>
        <div className="space-y-3">
            <Skeleton className="h-4 w-24" />
            {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="flex items-center gap-2">
                    <Skeleton className="h-4 w-4" />
                    <Skeleton className="h-4 w-32" />
                </div>
            ))}
        </div>
    </div>
);

const CategoryPageLoading = () => {
    return (
        <section className="mx-auto max-w-[1250px] space-y-4 p-4">
            <Skeleton className="h-4 w-56" />

            <div className="grid grid-cols-1 gap-3 lg:grid-cols-10 lg:gap-4">
                <aside className="hidden lg:col-span-2 lg:block">
                    <FilterSkeleton />
                </aside>

                <div className="min-w-0 space-y-4 lg:col-span-8">
                    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <ProductCardSkeleton key={i} />
                        ))}
                    </div>

                    <div className="flex justify-center gap-2">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <Skeleton key={i} className="h-9 w-9" />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default CategoryPageLoading