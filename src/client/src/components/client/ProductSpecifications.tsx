import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Card } from '../ui/card'

interface SpecAttribute {
    key: string
    value: string
}

interface SpecGroup {
    group: string
    attributes: SpecAttribute[]
}

interface ProductSpecificationsProps {
    specifications: SpecGroup[]
}

export default function ProductSpecifications({ specifications }: ProductSpecificationsProps) {
    const [expanded, setExpanded] = useState(false)

    return (
        <Card className="bg-white p-4 shadow-sm">
            <h2 className="mb-4 text-lg font-bold">Thông số kỹ thuật</h2>

            <div className="relative">
                <div
                    className={cn(
                        'space-y-5 overflow-hidden transition-all duration-300',
                        expanded ? 'max-h-[2000px]' : 'max-h-[320px]'
                    )}
                >
                    {specifications?.map((spec) => (
                        <div key={spec.group}>
                            <h3 className="mb-2 rounded-md bg-slate-50 px-3 py-2 text-sm font-semibold">
                                {spec.group}
                            </h3>

                            <div className="divide-y">
                                {spec.attributes.map((attr) => (
                                    <div
                                        key={attr.key}
                                        className="grid grid-cols-3 gap-4 px-3 py-2.5 text-sm"
                                    >
                                        <span className="col-span-1 text-muted-foreground">
                                            {attr.key}
                                        </span>
                                        <span className="col-span-2 font-medium text-gray-900">
                                            {attr.value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Lớp mờ dần ở đáy khi đang thu gọn */}
                {!expanded && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />
                )}
            </div>

            <div className="mt-2 flex justify-center">
                <Button
                    variant="outline"
                    onClick={() => setExpanded((prev) => !prev)}
                    className="gap-1 rounded-full border px-6 hover:bg-blue-50"
                >
                    {expanded ? 'Thu gọn' : 'Xem thêm'}
                    <ChevronDown
                        className={cn('h-4 w-4 transition-transform', expanded && 'rotate-180')}
                    />
                </Button>
            </div>
        </Card>
    )
}