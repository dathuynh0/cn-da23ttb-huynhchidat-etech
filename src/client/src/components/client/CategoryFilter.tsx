import { Filter } from "lucide-react";
import { useMemo } from "react";
import { Button } from "../ui/button";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { Label } from "../ui/label";

export interface PriceRange {
    min?: number;
    max?: number;
}

interface PriceOption extends PriceRange {
    id: string;
    label: string;
}

interface CategoryFilterProps {
    minPrice?: number | null; // giá đang lọc, lấy từ URL
    maxPrice?: number | null;
    onChange?: (range: PriceRange) => void;
}

const PRICE_OPTIONS: PriceOption[] = [
    { id: "under-2m", label: "Dưới 2 triệu", max: 2000000 },
    { id: "2m-5m", label: "Từ 2 - 5 triệu", min: 2000000, max: 5000000 },
    { id: "5m-10m", label: "Từ 5 - 10 triệu", min: 5000000, max: 10000000 },
    { id: "10m-20m", label: "Từ 10 - 20 triệu", min: 10000000, max: 20000000 },
    { id: "20m-30m", label: "Từ 20 - 30 triệu", min: 20000000, max: 30000000 },
    { id: "over-30m", label: "Trên 30 triệu", min: 30000000 },
];

const ALL_ID = "all";

const CategoryFilter = ({ minPrice, maxPrice, onChange }: CategoryFilterProps) => {
    const selectedPrice = useMemo(() => {
        const found = PRICE_OPTIONS.find(
            (o) => (o.min ?? null) === (minPrice ?? null) && (o.max ?? null) === (maxPrice ?? null)
        );
        return found?.id ?? ALL_ID;
    }, [minPrice, maxPrice]);

    const handleChange = (value: string) => {
        const opt = PRICE_OPTIONS.find((o) => o.id === value);
        onChange?.({ min: opt?.min, max: opt?.max });
    };

    const handleReset = () => handleChange(ALL_ID);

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
                    disabled={selectedPrice === ALL_ID}
                >
                    Thiết lập lại
                </Button>
            </div>
            <hr />

            <div className="space-y-3">
                <p className="font-bold">Theo giá</p>
                <RadioGroup value={selectedPrice} onValueChange={handleChange}>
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
        </div>
    );
};

export default CategoryFilter;