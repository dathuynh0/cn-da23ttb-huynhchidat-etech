import { Filter } from "lucide-react";
import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "../ui/button";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { Label } from "../ui/label";
import { useBrandStore } from "@/stores/useBrandStore";

interface PriceOption {
    id: string;
    label: string;
    min?: number;
    max?: number;
}

// Chỉnh lại theo đúng field của model Brand
interface BrandItem {
    _id: string;
    name: string;
    logo?: string | { url?: string };
}

const PRICE_OPTIONS: PriceOption[] = [
    { id: "under-2m", label: "Dưới 2 triệu", max: 2000000 },
    { id: "2m-5m", label: "Từ 2 - 5 triệu", min: 2000000, max: 5000000 },
    { id: "5m-10m", label: "Từ 5 - 10 triệu", min: 5000000, max: 10000000 },
    { id: "10m-20m", label: "Từ 10 - 20 triệu", min: 10000000, max: 20000000 },
    { id: "20m-30m", label: "Từ 20 - 30 triệu", min: 20000000, max: 30000000 },
    { id: "over-30m", label: "Trên 30 triệu", min: 30000000 },
];

// Giá trị phải khớp với dữ liệu lưu trong variants
const RAM_OPTIONS = ["4GB", "6GB", "8GB", "12GB", "16GB"];
const STORAGE_OPTIONS = ["64GB", "128GB", "256GB", "512GB", "1TB"];

const ALL_ID = "all";
const FILTER_KEYS = ["brand", "min", "max", "ram", "storage"];

const chipClass = (active: boolean) =>
    `rounded-md border px-3 py-1.5 text-sm cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 ${
        active
            ? "border-blue-700 bg-blue-50 text-blue-800 font-medium"
            : "border-gray-200 hover:border-blue-400"
    }`;

const CategoryFilter = () => {
    const brands = useBrandStore((s) => s.brands) as BrandItem[];
    const getBrandByUser = useBrandStore((s) => s.getBrandByUser);
    const [searchParams, setSearchParams] = useSearchParams();

    useEffect(() => {
        getBrandByUser();
    }, [getBrandByUser]);

    const getList = (key: string) => searchParams.get(key)?.split(",").filter(Boolean) ?? [];

    const selectedPrice =
        PRICE_OPTIONS.find(
            (o) =>
                String(o.min ?? "") === (searchParams.get("min") ?? "") &&
                String(o.max ?? "") === (searchParams.get("max") ?? "")
        )?.id ?? ALL_ID;

    const hasFilter = FILTER_KEYS.some((key) => searchParams.has(key));

    // Cập nhật URL, giữ nguyên các param khác
    const updateParams = (changes: Record<string, string | undefined>) => {
        const next = new URLSearchParams(searchParams);
        Object.entries(changes).forEach(([key, value]) => {
            if (value) next.set(key, value);
            else next.delete(key);
        });
        next.delete("page"); // đổi bộ lọc thì quay về trang 1
        setSearchParams(next);
    };

    const toggle = (key: string, value: string) => {
        const list = getList(key);
        const nextList = list.includes(value)
            ? list.filter((v) => v !== value)
            : [...list, value];
        updateParams({ [key]: nextList.join(",") });
    };

    const handlePriceChange = (id: string) => {
        const opt = PRICE_OPTIONS.find((o) => o.id === id);
        updateParams({ min: opt?.min?.toString(), max: opt?.max?.toString() });
    };

    const handleReset = () =>
        updateParams(Object.fromEntries(FILTER_KEYS.map((key) => [key, undefined])));

    const renderChips = (title: string, key: string, options: string[]) => (
        <div className="space-y-3">
            <p className="font-bold">{title}</p>
            <div className="flex flex-wrap gap-2">
                {options.map((value) => {
                    const active = getList(key).includes(value);
                    return (
                        <button
                            key={value}
                            type="button"
                            aria-pressed={active}
                            className={chipClass(active)}
                            onClick={() => toggle(key, value)}
                        >
                            {value}
                        </button>
                    );
                })}
            </div>
        </div>
    );

    return (
        <div className="bg-white rounded-lg p-4 space-y-4">
            <div className="flex justify-between items-center">
                <h2 className="flex items-center gap-2">
                    <Filter className="size-5" /> Bộ lọc
                </h2>
                <Button
                    variant="ghost"
                    className="text-blue-800"
                    onClick={handleReset}
                    disabled={!hasFilter}
                >
                    Thiết lập lại
                </Button>
            </div>
            <hr />

            <div className="space-y-3">
                <p className="font-bold">Thương hiệu</p>
                <div className="grid grid-cols-3 gap-2">
                    {brands.map((brand) => {
                        const active = getList("brand").includes(brand.name);
                        const logo =
                            typeof brand.logo === "string" ? brand.logo : brand.logo?.url;
                        return (
                            <button
                                key={brand._id}
                                type="button"
                                title={brand.name}
                                aria-label={brand.name}
                                aria-pressed={active}
                                className={`${chipClass(active)} flex h-10 items-center justify-center px-2`}
                                onClick={() => toggle("brand", brand.name)}
                            >
                                {logo ? (
                                    <img
                                        src={logo}
                                        alt={brand.name}
                                        className="max-h-6 max-w-full object-contain"
                                    />
                                ) : (
                                    <span className="truncate">{brand.name}</span>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>
            <hr />

            <div className="space-y-3">
                <p className="font-bold">Theo giá</p>
                <RadioGroup value={selectedPrice} onValueChange={handlePriceChange}>
                    <div className="flex items-center gap-2">
                        <RadioGroupItem value={ALL_ID} id="price-all" />
                        <Label htmlFor="price-all" className="cursor-pointer">
                            Tất cả
                        </Label>
                    </div>
                    {PRICE_OPTIONS.map((opt) => (
                        <div key={opt.id} className="flex items-center gap-2">
                            <RadioGroupItem value={opt.id} id={`price-${opt.id}`} />
                            <Label htmlFor={`price-${opt.id}`} className="cursor-pointer">
                                {opt.label}
                            </Label>
                        </div>
                    ))}
                </RadioGroup>
            </div>
            <hr />

            {renderChips("RAM", "ram", RAM_OPTIONS)}
            <hr />
            {renderChips("Bộ nhớ trong", "storage", STORAGE_OPTIONS)}
        </div>
    );
};

export default CategoryFilter;