import { motion } from 'framer-motion'
import {
    Controller,
    useFieldArray,
    useForm,
    type Control,
    type UseFormRegister,
} from 'react-hook-form';
import type { Variant, Specification } from '@/types/other';
import { Field, FieldLabel } from '../ui/field';
import { Input } from '../ui/input';
import { Switch } from '../ui/switch';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Plus, Trash2, X } from 'lucide-react';
import { useProductStore } from '@/stores/useProductStore';
import { useParams } from 'react-router-dom';

interface CreateVariantProps {
    isOpen: boolean;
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


const CreateVariant = ({ isOpen, onClose }: CreateVariantProps) => {
    const { id } = useParams()
    const { register, reset, control, handleSubmit } = useForm<Variant>({
        defaultValues: {
            sku: '',
            color: '',
            ram: '',
            storage: '',
            price: 0,
            salePrice: 0,
            isActive: true,
            main: false,
            specifications: [emptySpecification],
        },
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'specifications',
    });

    const addVariant = useProductStore.getState().addVariant

    const onSubmit = (data: Variant) => {
         const cleaned: Variant = {
            ...data,
            specifications: data.specifications
                .map((s) => ({
                    group: s.group.trim(),
                    attributes: s.attributes.filter(
                        (a) => a.key.trim() && a.value.trim()
                    ),
                }))
                .filter((s) => s.group && s.attributes.length > 0),
        };
        
        const success = addVariant(id, cleaned)
        if (success) {
            reset()
            onClose()
        }
    };

    return (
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
                <h1 className='text-lg font-bold'>Tạo phiên bản mới</h1>
                <hr />
                <form className='space-y-3' onSubmit={handleSubmit(onSubmit)}>
                    <div className='flex items-center gap-3'>
                        <Field>
                            <FieldLabel htmlFor='sku'>Mã sản phẩm <span className='text-red-600'>*</span></FieldLabel>
                            <Input id='sku' placeholder='Vd: IP18-256GB' {...register('sku', { required: true })} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor='color'>Màu sắc <span className='text-red-600'>*</span></FieldLabel>
                            <Input id='color' placeholder='Vd: Đen Classic' {...register('color', { required: true })} />
                        </Field>
                    </div>
                    <div className='flex items-center gap-3'>
                        <Field>
                            <FieldLabel htmlFor='ram'>RAM <span className='text-red-600'>*</span></FieldLabel>
                            <Input id='ram' placeholder='Vd: 12GB' {...register('ram', { required: true })} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor='storage'>Bộ nhớ trong <span className='text-red-600'>*</span></FieldLabel>
                            <Input id='storage' placeholder='Vd: 256GB' {...register('storage', { required: true })} />
                        </Field>
                    </div>
                    <div className='flex items-center gap-3'>
                        <Field>
                            <FieldLabel htmlFor='price'>Giá bán (VNĐ) <span className='text-red-600'>*</span></FieldLabel>
                            <Input type='number' id='price' placeholder='Vd: 12000000' {...register('price', { valueAsNumber: true })} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor='salePrice'>Giá khuyến mãi (VNĐ)</FieldLabel>
                            <Input type='number' id='salePrice' placeholder='Vd: 11000000' {...register('salePrice', { valueAsNumber: true })} />
                        </Field>
                    </div>
                    <div className='flex items-center'>
                        <Field>
                            <FieldLabel>Đang bán</FieldLabel>
                            <Controller
                                control={control}
                                name='isActive'
                                render={({ field }) => (
                                    <Switch
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                    />
                                )}
                            />
                        </Field>
                        <Field>
                            <FieldLabel>Sản phẩm chính</FieldLabel>
                            <Controller
                                control={control}
                                name='main'
                                render={({ field }) => (
                                    <Switch
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                    />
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

                    <hr />
                    <div className='flex items-center gap-2'>
                        <Button type='button' variant='destructive' onClick={onClose}>
                            Thoát
                        </Button>
                        <Button
                            variant='ghost'
                            className='bg-blue-900 text-white'
                            type='submit'
                        >
                            Tạo phiên bản
                        </Button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
};

export default CreateVariant;