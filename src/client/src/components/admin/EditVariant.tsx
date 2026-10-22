import type { Specification, Variant } from "@/types/other"
import { AnimatePresence, motion } from "framer-motion"; 
import { Field, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import { Controller, useFieldArray, useForm, type Control, type UseFormRegister } from "react-hook-form";
import { Switch } from "../ui/switch";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Plus, Trash2, X } from "lucide-react";
import { useProductStore } from "@/stores/useProductStore";
import { useParams } from "react-router-dom";
import { toast } from "sonner";

interface EditVariantProps {
    isOpen: Variant | null;
    onClose: () => void;
}

const emptySpecification: Specification = {
    group: '',
    attributes: [{ key: '', value: '' }],
};

/* ---------- Component con: 1 nhóm thông số ---------- */
interface SpecificationGroupProps {
    groupIndex: number;
    control: Control<Variant>;
    register: UseFormRegister<Variant>;
    canRemove: boolean;
    onRemoveGroup: () => void;
}

const SpecificationGroup = ({
    groupIndex,
    control,
    register,
    canRemove,
    onRemoveGroup,
}: SpecificationGroupProps) => {
    const { fields, append, remove } = useFieldArray({
        control,
        name: `specifications.${groupIndex}.attributes`,
    });

    return (
        <div className='space-y-2 rounded-md border p-3'>
            <div className='flex items-end gap-2'>
                <Field>
                    <FieldLabel htmlFor={`group-${groupIndex}`}>Tên nhóm</FieldLabel>
                    <Input
                        id={`group-${groupIndex}`}
                        placeholder='Vd: Màn hình, Camera, Pin...'
                        {...register(`specifications.${groupIndex}.group`)}
                    />
                </Field>
                {canRemove && (
                    <Button
                        type='button'
                        variant='destructive'
                        size='icon'
                        onClick={onRemoveGroup}
                    >
                        <Trash2 className='h-4 w-4' />
                    </Button>
                )}
            </div>

            <div className='space-y-2'>
                {fields.map((field, attrIndex) => (
                    <div key={field.id} className='flex items-center gap-2'>
                        <Input
                            placeholder='Thuộc tính (Vd: Kích thước)'
                            {...register(
                                `specifications.${groupIndex}.attributes.${attrIndex}.key`
                            )}
                        />
                        <Input
                            placeholder='Giá trị (Vd: 6.7 inch)'
                            {...register(
                                `specifications.${groupIndex}.attributes.${attrIndex}.value`
                            )}
                        />
                        <Button
                            type='button'
                            variant='outline'
                            size='icon'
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
    const { register, handleSubmit, control } = useForm<Variant>({
        defaultValues: {
            _id: isOpen?._id,
            sku: isOpen?.sku,
            color: isOpen?.color,
            ram: isOpen?.ram,
            storage: isOpen?.storage,
            price: isOpen?.price,
            salePrice: isOpen?.salePrice,
            quantity: isOpen?.quantity,
            specifications: isOpen?.specifications,
            isActive: isOpen?.isActive
        }
    })

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'specifications',
    });

    const onSubmit = async (data: Variant) => {
        if (data.salePrice > data.price) {
            toast.error('Giá giảm không được lớn hơn giá bán')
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
                        className="fixed inset-0 z-20 flex items-center justify-center bg-black/10 p-4 cursor-pointer"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                    >
                        <motion.div
                            className="relative flex max-h-[85vh] w-full max-w-xl flex-col space-y-3 overflow-y-auto rounded-lg bg-white p-4 shadow-lg cursor-default"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <h2 className="text-lg font-bold">{isOpen.sku}</h2>
                            <hr />
                            <form onSubmit={handleSubmit(onSubmit)} action="" className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <Field>
                                        <FieldLabel>SKU</FieldLabel>
                                        <Input value={isOpen.sku} disabled/>
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor="color">Màu sắc (Cách nhau bởi dấu phẩy)</FieldLabel>
                                        <Input id="color" {...register('color')} placeholder="Vd: Titan, Tím mộng mơ..."/>
                                    </Field>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Field>
                                        <FieldLabel htmlFor="ram">RAM</FieldLabel>
                                        <Input id="ram" {...register('ram')} placeholder="Vd: 12GB"/>
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor="storage">Bộ nhớ trong</FieldLabel>
                                        <Input id="storage" {...register('storage')} placeholder="Vd: 256GB"/>
                                    </Field>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Field>
                                        <FieldLabel htmlFor="price">Giá bán</FieldLabel>
                                        <Input type="number" id="price" {...register('price')} placeholder="Vd: 20000000"/>
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor="salePrice">Giá giảm</FieldLabel>
                                        <Input type="number" id="salePrice" {...register('salePrice')} placeholder="Vd: 15000000"/>
                                    </Field>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Field>
                                        <FieldLabel>Tồn kho</FieldLabel>
                                        <Input type="number" {...register('quantity')} placeholder="Vd: 20" disabled/>
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor="salePrice">Đang bán</FieldLabel>
                                        <Controller
                                            name="isActive"
                                            control={control}
                                            render={({ field }) => (
                                                <Switch checked={field.value} onCheckedChange={field.onChange}/>
                                            )}
                                        />
                                    </Field>
                                </div>

                                <Card>
                                    <CardHeader className='flex items-center justify-between'>
                                        <CardTitle>Thông số kỹ thuật</CardTitle>
                                        <Button
                                            type='button'
                                            variant='outline'
                                            className='text-xs'
                                            onClick={() => append(emptySpecification)}
                                        >
                                            <Plus className='h-4 w-4' /> Thêm nhóm
                                        </Button>
                                    </CardHeader>
                                    <CardContent className='space-y-3'>
                                        {fields.map((field, index) => (
                                            <SpecificationGroup
                                                key={field.id}
                                                groupIndex={index}
                                                control={control}
                                                register={register}
                                                canRemove={fields.length > 1}
                                                onRemoveGroup={() => remove(index)}
                                            />
                                        ))}
                                    </CardContent>
                                </Card>

                                <div className="flex items-center gap-3 pt-4">
                                    <Button
                                        type="button"
                                        variant={"destructive"}
                                        onClick={onClose}
                                        title="Hủy"
                                    >
                                        Hủy
                                    </Button>
                                    <Button
                                        type="submit"
                                        variant='ghost'
                                        className='bg-blue-900 text-white'
                                        title="Cập nhật"
                                    >
                                        Cập nhật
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