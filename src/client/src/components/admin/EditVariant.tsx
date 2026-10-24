import type { Specification, Variant } from "@/types/other"
import { AnimatePresence, motion } from "framer-motion";
import { Field, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import { useFieldArray, useForm, useWatch, type Control, type UseFormRegister } from "react-hook-form";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Plus, Trash2, X } from "lucide-react";
import { useProductStore } from "@/stores/useProductStore";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import { NativeSelect, NativeSelectOption } from "../ui/native-select";
import { useEffect } from "react";

interface EditVariantProps {
    isOpen: Variant | null;
    onClose: () => void;
}

const createEmptySpecification = (): Specification => ({
    group: '',
    attributes: [{ key: '', value: '' }],
});

/* ---------- Component con: 1 nhóm thông số ---------- */
interface SpecificationGroupProps {
    groupIndex: number;
    control: Control<Variant>;
    register: UseFormRegister<Variant>;
    onRemoveGroup: () => void;
}

const SpecificationGroup = ({
    groupIndex,
    control,
    register,
    onRemoveGroup,
}: SpecificationGroupProps) => {
    const { fields, append, remove } = useFieldArray({
        control,
        name: `specifications.${groupIndex}.attributes`,
    });

    return (
        <div className='space-y-3 rounded-lg border bg-muted/30 p-3'>
            <div className='flex items-end gap-2'>
                <Field>
                    <FieldLabel htmlFor={`group-${groupIndex}`}>Tên nhóm</FieldLabel>
                    <Input
                        id={`group-${groupIndex}`}
                        placeholder='Vd: Màn hình, Camera, Pin...'
                        {...register(`specifications.${groupIndex}.group`)}
                    />
                </Field>
                <Button
                    type='button'
                    variant='ghost'
                    size='icon'
                    title='Xóa nhóm'
                    className='shrink-0 text-red-600 hover:bg-red-50 hover:text-red-700'
                    onClick={onRemoveGroup}
                >
                    <Trash2 className='h-4 w-4' />
                </Button>
            </div>

            <div className='space-y-2'>
                {fields.map((field, attrIndex) => (
                    <div key={field.id} className='flex items-center gap-2'>
                        <Input
                            placeholder='Thuộc tính (Vd: Kích thước)'
                            {...register(`specifications.${groupIndex}.attributes.${attrIndex}.key`)}
                        />
                        <Input
                            placeholder='Giá trị (Vd: 6.7 inch)'
                            {...register(`specifications.${groupIndex}.attributes.${attrIndex}.value`)}
                        />
                        <Button
                            type='button'
                            variant='outline'
                            size='icon'
                            className='shrink-0'
                            disabled={fields.length === 1}
                            onClick={() => remove(attrIndex)}
                        >
                            <X className='h-4 w-4' />
                        </Button>
                    </div>
                ))}
            </div>

            <Button
                type='button'
                variant='outline'
                size='sm'
                className='text-xs'
                onClick={() => append({ key: '', value: '' })}
            >
                <Plus className='h-4 w-4' /> Thêm thuộc tính
            </Button>
        </div>
    );
};

const EditVariant = ({ isOpen, onClose }: EditVariantProps) => {
    const { id } = useParams()
    const { productLoading, updateVariant } = useProductStore()
    const { register, handleSubmit, control, reset } = useForm<Variant>({
        defaultValues: {
            _id: isOpen?._id,
            sku: isOpen?.sku,
            attributes: isOpen?.attributes?.length ? isOpen.attributes : [{ color: '', stock: 0 }],
            ram: isOpen?.ram,
            storage: isOpen?.storage,
            price: isOpen?.price,
            salePrice: isOpen?.salePrice,
            main: isOpen?.main,
            specifications: isOpen?.specifications ?? [],
            status: isOpen?.status
        }
    })

    // Nạp lại dữ liệu mỗi khi mở một variant khác
    useEffect(() => {
        if (isOpen) {
            reset({
                ...isOpen,
                attributes: isOpen.attributes?.length ? isOpen.attributes : [{ color: '', stock: 0 }],
                specifications: isOpen.specifications ?? [],
            })
        }
    }, [isOpen, reset])

    // Màu sắc + tồn kho
    const colors = useFieldArray({ control, name: 'attributes' })
    // Nhóm thông số kỹ thuật
    const specs = useFieldArray({ control, name: 'specifications' })

    const attributes = useWatch({ control, name: 'attributes' })
    const totalStock = (attributes ?? []).reduce((sum, a) => sum + (Number(a?.stock) || 0), 0)

    const onSubmit = async (data: Variant) => {
        if (data.salePrice > 0 && data.salePrice >= data.price) {
            toast.error('Giá giảm phải nhỏ hơn giá bán')
            return
        }

        const names = data.attributes.map((a) => a.color.trim().toLowerCase())
        if (names.some((n) => !n)) {
            toast.error('Vui lòng nhập tên cho tất cả các màu')
            return
        }
        if (new Set(names).size !== names.length) {
            toast.error('Có màu bị trùng tên trong phiên bản')
            return
        }

        const success = await updateVariant(id, data)
        if (success) {
            onClose()
        }
    }

    return (
        <AnimatePresence>
            {
                isOpen && (
                    <motion.div
                        className="fixed inset-0 z-20 flex cursor-pointer items-center justify-center bg-black/10 p-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                    >
                        <motion.div
                            className="relative flex max-h-[85vh] w-full max-w-2xl cursor-default flex-col space-y-3 overflow-y-auto rounded-xl bg-white p-5 shadow-lg"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-bold">Cập nhật phiên bản {isOpen.sku}</h2>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={onClose}
                                    title="Đóng"
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                            <hr />

                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                                {/* Thông tin chung */}
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <Field>
                                        <FieldLabel>SKU</FieldLabel>
                                        <Input value={isOpen.sku} disabled />
                                    </Field>
                                    <Field>
                                        <FieldLabel>Trạng thái</FieldLabel>
                                        <NativeSelect {...register('status')}>
                                            <NativeSelectOption value='active'>Đang bán</NativeSelectOption>
                                            <NativeSelectOption value='inactive'>Đang ẩn</NativeSelectOption>
                                            <NativeSelectOption value='outOfStock'>Hết hàng</NativeSelectOption>
                                        </NativeSelect>
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor="ram">RAM</FieldLabel>
                                        <Input id="ram" {...register('ram')} placeholder="Vd: 12GB" />
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor="storage">Bộ nhớ trong</FieldLabel>
                                        <Input id="storage" {...register('storage')} placeholder="Vd: 256GB" />
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor="price">Giá bán</FieldLabel>
                                        <Input
                                            type="number"
                                            min={0}
                                            id="price"
                                            {...register('price', { valueAsNumber: true })}
                                            placeholder="Vd: 20000000"
                                        />
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor="salePrice">Giá giảm</FieldLabel>
                                        <Input
                                            type="number"
                                            min={0}
                                            id="salePrice"
                                            {...register('salePrice', { valueAsNumber: true })}
                                            placeholder="Vd: 15000000"
                                        />
                                    </Field>
                                </div>

                                {/* Màu sắc & tồn kho */}
                                <Card>
                                    <CardHeader className='flex items-center justify-between'>
                                        <CardTitle className="font-bold">Màu sắc & tồn kho</CardTitle>
                                        <Button
                                            type='button'
                                            variant='outline'
                                            className='text-xs'
                                            onClick={() => colors.append({ color: '', stock: 0 })}
                                        >
                                            <Plus className='h-4 w-4' /> Thêm màu
                                        </Button>
                                    </CardHeader>
                                    <CardContent className='space-y-2'>
                                        {colors.fields.map((field, index) => (
                                            <div key={field.id} className='flex items-end gap-2'>
                                                <Field>
                                                    <Input
                                                        placeholder="Vd: Titan, Tím mộng mơ..."
                                                        {...register(`attributes.${index}.color`)}
                                                    />
                                                </Field>
                                                <Field className='max-w-36'>
                                                    <Input
                                                        type="number"
                                                        min={0}
                                                        placeholder="Vd: 20"
                                                        {...register(`attributes.${index}.stock`, { valueAsNumber: true })}
                                                        readOnly
                                                    />
                                                </Field>
                                                <Button
                                                    type='button'
                                                    variant='outline'
                                                    size='icon'
                                                    className='shrink-0'
                                                    title='Xóa màu'
                                                    disabled={colors.fields.length === 1}
                                                    onClick={() => colors.remove(index)}
                                                >
                                                    <X className='h-4 w-4' />
                                                </Button>
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>

                                {/* Thông số kỹ thuật */}
                                <Card>
                                    <CardHeader className='flex items-center justify-between'>
                                        <CardTitle className="font-bold">Thông số kỹ thuật</CardTitle>
                                        <Button
                                            type='button'
                                            variant='outline'
                                            className='text-xs'
                                            onClick={() => specs.append(createEmptySpecification())}
                                        >
                                            <Plus className='h-4 w-4' /> Thêm nhóm
                                        </Button>
                                    </CardHeader>
                                    <CardContent className='space-y-3'>
                                        {specs.fields.length === 0 && (
                                            <p className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
                                                Chưa có thông số nào. Bấm "Thêm nhóm" để thêm.
                                            </p>
                                        )}
                                        {specs.fields.map((field, index) => (
                                            <SpecificationGroup
                                                key={field.id}
                                                groupIndex={index}
                                                control={control}
                                                register={register}
                                                onRemoveGroup={() => specs.remove(index)}
                                            />
                                        ))}
                                    </CardContent>
                                </Card>

                                <div className="sticky -bottom-5 -mx-5 flex items-center justify-end gap-2 border-t bg-white/90 px-5 py-3 backdrop-blur">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={onClose}
                                        title="Hủy"
                                    >
                                        Hủy
                                    </Button>
                                    <Button
                                        type="submit"
                                        variant='ghost'
                                        className='bg-blue-900 text-white hover:bg-blue-800 hover:text-white'
                                        title="Cập nhật"
                                        disabled={productLoading}
                                    >
                                        {productLoading ? 'Đang lưu...' : 'Cập nhật'}
                                    </Button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )
            }
        </AnimatePresence>
    )
}

export default EditVariant