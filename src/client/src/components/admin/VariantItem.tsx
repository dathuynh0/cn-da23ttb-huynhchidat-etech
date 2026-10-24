import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Plus, Star, Trash2, X } from "lucide-react"
import { useFieldArray, useWatch, type Control, type UseFormRegister } from "react-hook-form"

interface Props {
    index: number
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    control: Control<any>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    register: UseFormRegister<any>
    isMain: boolean
    onSetMain: () => void
    onRemove: () => void
    canRemove: boolean
}

/* ---------- 1 nhóm thông số: group + nhiều cặp key/value ---------- */
const SpecGroup = ({
    base, control, register, onRemoveGroup,
}: {
    base: string // vd: variants.0.specifications.1
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    control: Control<any>
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    register: UseFormRegister<any>
    onRemoveGroup: () => void
}) => {
    const { fields, append, remove } = useFieldArray({ control, name: `${base}.attributes` })

    return (
        <div className="rounded-lg border bg-muted/30 p-3 space-y-3">
            <div className="flex items-center gap-2">
                <Input
                    {...register(`${base}.group`)}
                    placeholder="Tên nhóm (VD: Màn hình, Camera, Pin...)"
                    className="font-medium"
                />
                <Button type="button" variant="ghost" size="icon" onClick={onRemoveGroup}
                    className="text-red-600 hover:text-red-700 shrink-0">
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>

            <div className="space-y-2">
                {fields.map((f, i) => (
                    <div key={f.id} className="flex items-center gap-2">
                        <Input {...register(`${base}.attributes.${i}.key`)} placeholder="Tên thông số" />
                        <Input {...register(`${base}.attributes.${i}.value`)} placeholder="Giá trị" />
                        <Button type="button" variant="ghost" size="icon" onClick={() => remove(i)}
                            className="shrink-0 text-muted-foreground hover:text-red-600">
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                ))}
            </div>

            <Button type="button" variant="outline" size="sm" onClick={() => append({ key: '', value: '' })}>
                <Plus className="mr-1 h-3.5 w-3.5" /> Thêm thông số
            </Button>
        </div>
    )
}

/* ---------- 1 phiên bản ---------- */
const VariantItem = ({ index, control, register, isMain, onSetMain, onRemove, canRemove }: Props) => {
    const base = `variants.${index}`

    
    const colors = useFieldArray({ control, name: `${base}.attributes` })
    
    const specs = useFieldArray({ control, name: `${base}.specifications` })

    return (
        <div className={`rounded-xl border p-4 space-y-5 ${isMain ? 'border-blue-900 ring-1 ring-blue-900' : ''}`}>
            {/* Header */}
            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <h3 className="font-semibold">Phiên bản {index + 1}</h3>
                    {isMain && (
                        <span className="inline-flex items-center gap-1 rounded bg-blue-900 px-2 py-0.5 text-xs text-white">
                            <Star className="h-3 w-3" /> Phiên bản chính
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    {!isMain && (
                        <Button type="button" variant="outline" size="sm" onClick={onSetMain}>
                            Đặt làm chính
                        </Button>
                    )}
                    {canRemove && (
                        <Button type="button" variant="ghost" size="sm" onClick={onRemove}
                            className="text-red-600 hover:text-red-700">
                            <Trash2 className="mr-1 h-4 w-4" /> Xóa
                        </Button>
                    )}
                </div>
            </div>

            {/* Thông tin chung */}
            <div className="grid gap-4 md:grid-cols-4">
                <Field>
                    <FieldLabel>SKU <span className="text-red-600">*</span></FieldLabel>
                    <Input {...register(`${base}.sku`)} placeholder="VD: IP16PM-256-BLK" className="uppercase" />
                </Field>
                <Field>
                    <FieldLabel>Dung lượng (Storage)</FieldLabel>
                    <Input {...register(`${base}.storage`)} placeholder="VD: 256GB" />
                </Field>
                <Field>
                    <FieldLabel>RAM</FieldLabel>
                    <Input {...register(`${base}.ram`)} placeholder="VD: 8GB" />
                </Field>
                <Field>
                    <FieldLabel>Trạng thái</FieldLabel>
                    <NativeSelect {...register(`${base}.status`)}>
                        <NativeSelectOption value="active">Đang bán</NativeSelectOption>
                        <NativeSelectOption value="inactive">Ngừng bán</NativeSelectOption>
                        <NativeSelectOption value="outOfStock">Hết hàng</NativeSelectOption>
                    </NativeSelect>
                </Field>
            </div>

            {/* Giá */}
            <div className="grid gap-4 md:grid-cols-2">
                <Field>
                    <FieldLabel>Giá gốc <span className="text-red-600">*</span></FieldLabel>
                    <Input type="number" min={0} {...register(`${base}.price`, { valueAsNumber: true })} />
                </Field>
                <Field>
                    <FieldLabel>Giá khuyến mãi</FieldLabel>
                    <Input type="number" min={0} {...register(`${base}.salePrice`, { valueAsNumber: true })} />
                </Field>
            </div>

            {/* Màu sắc & tồn kho */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold">Màu sắc & tồn kho</h4>
                    <Button 
                        type="button" 
                        variant="ghost" 
                        size="sm"
                        className='bg-blue-900 text-white'
                        onClick={() => colors.append({ color: '', stock: 0 })}>
                        <Plus className="mr-1 h-3.5 w-3.5" /> Thêm màu
                    </Button>
                </div>

                <div className="space-y-2">
                    {colors.fields.map((f, i) => (
                        <div key={f.id} className="flex items-end gap-2">
                            <Field>
                                {i === 0 && <FieldLabel>Màu</FieldLabel>}
                                <Input {...register(`${base}.attributes.${i}.color`)} placeholder="VD: Titan Đen" />
                            </Field>
                            <Field className="max-w-40">
                                {i === 0 && <FieldLabel>Tồn kho</FieldLabel>}
                                <Input type="number" min={0}
                                    {...register(`${base}.attributes.${i}.stock`, { valueAsNumber: true })} readOnly/>
                            </Field>
                            <Button 
                                type="button" 
                                variant="destructive" 
                                size="icon"
                                disabled={colors.fields.length === 1}
                                onClick={() => colors.remove(i)}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Thông số kỹ thuật */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold">Thông số kỹ thuật ({specs.fields.length} nhóm)</h4>
                    <Button type="button" variant="outline" size="sm"
                        onClick={() => specs.append({ group: '', attributes: [{ key: '', value: '' }] })}>
                        <Plus className="mr-1 h-3.5 w-3.5" /> Thêm nhóm
                    </Button>
                </div>

                {specs.fields.length === 0 && (
                    <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
                        Chưa có thông số nào.
                    </p>
                )}

                <div className="space-y-3">
                    {specs.fields.map((f, g) => (
                        <SpecGroup
                            key={f.id}
                            base={`${base}.specifications.${g}`}
                            control={control}
                            register={register}
                            onRemoveGroup={() => specs.remove(g)}
                        />
                    ))}
                </div>
            </div>
        </div>
    )
}

export default VariantItem