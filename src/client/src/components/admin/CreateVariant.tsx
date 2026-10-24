import { motion } from 'framer-motion'
import {
    Controller,
    useFieldArray,
    useForm,
    useWatch,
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
import { NativeSelect, NativeSelectOption } from '../ui/native-select';
import { toast } from 'sonner';

interface CreateVariantProps {
    isOpen: boolean;
    onClose: () => void;
}

// Tạo object mới mỗi lần để các nhóm không dùng chung tham chiếu
const createEmptySpecification = (): Specification => ({
    group: '',
    attributes: [{ key: '', value: '' }],
});

const createDefaultValues = (): Variant => ({
    sku: '',
    attributes: [{ color: '', stock: 0 }],
    ram: '',
    storage: '',
    price: 0,
    salePrice: 0,
    status: '',
    main: false,
    specifications: [],
});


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


const CreateVariant = ({ isOpen, onClose }: CreateVariantProps) => {
    const { id } = useParams()
    const { productLoading } = useProductStore()
    const { register, reset, control, handleSubmit } = useForm<Variant>({
        defaultValues: createDefaultValues(),
    });

    const colors = useFieldArray({ control, name: 'attributes' });
  
    const specs = useFieldArray({ control, name: 'specifications' });

    const addVariant = useProductStore.getState().addVariant

    const handleClose = () => {
        reset(createDefaultValues())
        onClose()
    }

    const onSubmit = async (data: Variant) => {
        // Kiểm tra giá
        if (!(data.price > 0)) {
            toast.error('Giá bán phải lớn hơn 0')
            return
        }
        if (data.salePrice > 0 && data.salePrice >= data.price) {
            toast.error('Giá khuyến mãi phải nhỏ hơn giá bán')
            return
        }

        const names = data.attributes.map((a) => a.color.trim().toLowerCase())
        if (names.length === 0 || names.some((n) => !n)) {
            toast.error('Vui lòng nhập tên cho tất cả các màu')
            return
        }
        if (new Set(names).size !== names.length) {
            toast.error('Có màu bị trùng tên trong phiên bản')
            return
        }

        const cleaned: Variant = {
            ...data,
            sku: data.sku.trim().toUpperCase(),
            attributes: data.attributes.map((a) => ({
                color: a.color.trim(),
                stock: Number(a.stock) || 0,
            })),
            specifications: data.specifications
                .map((s) => ({
                    group: s.group.trim(),
                    attributes: s.attributes.filter(
                        (a) => a.key.trim() && a.value.trim()
                    ),
                }))
                .filter((s) => s.group && s.attributes.length > 0),
        };

        const success = await addVariant(id, cleaned)
        if (success) {
            handleClose()
        }
    };

    return (
        <motion.div
            className="fixed inset-0 z-20 flex cursor-pointer items-center justify-center bg-black/10 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
        >
            <motion.div
                className="relative flex max-h-[85vh] w-full max-w-2xl cursor-default flex-col space-y-3 overflow-y-auto rounded-xl bg-white p-5 shadow-lg"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                onClick={(e) => e.stopPropagation()}
            >
                <div className='flex items-center justify-between'>
                    <h1 className='text-lg font-bold'>Tạo phiên bản mới</h1>
                    <Button type='button' variant='ghost' size='icon' title='Đóng' onClick={handleClose}>
                        <X className='h-4 w-4' />
                    </Button>
                </div>
                <hr />

                <form className='space-y-5' onSubmit={handleSubmit(onSubmit)}>
                    {/* Thông tin chung */}
                    <div className='grid gap-3 sm:grid-cols-2'>
                        <Field>
                            <FieldLabel htmlFor='sku'>Mã sản phẩm (SKU) <span className='text-red-600'>*</span></FieldLabel>
                            <Input
                                id='sku'
                                className='uppercase'
                                placeholder='Vd: IP18-256GB'
                                {...register('sku', { required: true })}
                            />
                        </Field>
                        <Field>
                            <FieldLabel>Trạng thái</FieldLabel>
                            
                            <NativeSelect {...register('status')}>
                                <NativeSelectOption value=''>- Trạng thái phiên bản -</NativeSelectOption>
                                <NativeSelectOption value='active'>Đang bán</NativeSelectOption>
                                <NativeSelectOption value='inactive'>Đang ẩn</NativeSelectOption>
                                <NativeSelectOption value='outOfStock'>Hết hàng</NativeSelectOption>
                            </NativeSelect>
                        </Field>
                        <Field>
                            <FieldLabel htmlFor='ram'>RAM</FieldLabel>
                            <Input id='ram' placeholder='Vd: 12GB' {...register('ram')} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor='storage'>Bộ nhớ trong</FieldLabel>
                            <Input id='storage' placeholder='Vd: 256GB' {...register('storage')} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor='price'>Giá bán (VNĐ) <span className='text-red-600'>*</span></FieldLabel>
                            <Input
                                type='number'
                                min={0}
                                id='price'
                                placeholder='Vd: 12000000'
                                {...register('price', { valueAsNumber: true })}
                            />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor='salePrice'>Giá khuyến mãi (VNĐ)</FieldLabel>
                            <Input
                                type='number'
                                min={0}
                                id='salePrice'
                                placeholder='Vd: 11000000'
                                {...register('salePrice', { valueAsNumber: true })}
                            />
                        </Field>
                        <Field>
                            <FieldLabel>Phiên bản chính</FieldLabel>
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

                    {/* Màu sắc & tồn kho */}
                    <Card>
                        <CardHeader className='flex items-center justify-between'>
                            <CardTitle className='font-bold'>Màu sắc & tồn kho <span className='text-red-600'>*</span></CardTitle>
                          
                            <Button
                                type='button'
                                variant='ghost'
                                className='text-xs bg-blue-900 text-white'
                                onClick={() => colors.append({ color: '', stock: 0 })}
                            >
                                <Plus className='h-4 w-4' /> Thêm màu
                            </Button>
                        </CardHeader>
                        <CardContent className='space-y-2'>
                            {colors.fields.map((field, index) => (
                                <div key={field.id} className='flex items-end gap-2'>
                                    <Field>
                                        {index === 0 && <FieldLabel>Màu sắc</FieldLabel>}
                                        <Input
                                            placeholder='Vd: Đen Classic'
                                            {...register(`attributes.${index}.color`)}
                                        />
                                    </Field>
                                    <Field className='max-w-36'>
                                        {index === 0 && <FieldLabel>Tồn kho</FieldLabel>}
                                        <Input
                                            type='number'
                                            min={0}
                                            placeholder='Vd: 20'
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
                            <CardTitle className='font-bold'>Thông số kỹ thuật</CardTitle>
                            <Button
                                type='button'
                                variant='ghost'
                                className='text-xs bg-blue-900 text-white'
                                onClick={() => specs.append(createEmptySpecification())}
                            >
                                <Plus className='h-4 w-4' /> Thêm nhóm
                            </Button>
                        </CardHeader>
                        <CardContent className='space-y-3'>
                            {specs.fields.length === 0 && (
                                <p className='rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground'>
                                    Chưa có thông số nào.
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

                    <div className='sticky -bottom-5 -mx-5 flex items-center justify-end gap-2 border-t bg-white/90 px-5 py-3 backdrop-blur'>
                        <Button type='button' variant='outline' onClick={handleClose}>
                            Thoát
                        </Button>
                        <Button
                            variant='ghost'
                            className='bg-blue-900 text-white hover:bg-blue-800 hover:text-white'
                            type='submit'
                            disabled={productLoading}
                        >
                            Tạo phiên bản
                        </Button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
};

export default CreateVariant