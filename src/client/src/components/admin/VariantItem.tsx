import {
  Controller, useFieldArray,
  type Control, type FieldErrors, type UseFormRegister,
} from 'react-hook-form';
import { Plus, Star, Trash2 } from 'lucide-react';
import SpecGroupItem from './SpecGroupItem';
import FormField from './FormField';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import type { Variant } from '@/types/other';

interface ProductForm {
    categoryId: string;
    brandId: string;
    supplierId: string;
    name: string;
    description: string;
    images: FileList | [];
    variants: Variant[];
}

interface Props {
  index: number;
  control: Control<ProductForm>;
  register: UseFormRegister<ProductForm>;
  errors: FieldErrors<ProductForm>;
  isMain: boolean;
  onSetMain: () => void;
  onRemove: () => void;
  canRemove: boolean;
}

const VariantItem = ({
  index, control, register, isMain, onSetMain, onRemove, canRemove,
}: Props) => {
  const {
    fields: groupFields, append: appendGroup, remove: removeGroup,
  } = useFieldArray({ control, name: `variants.${index}.specifications` });


  return (
    <Card className={isMain ? 'border-primary/60 shadow-sm' : ''}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div className="flex items-center gap-2">
                <CardTitle className="">Phiên bản #{index + 1}</CardTitle>
                {isMain && (
                    <Badge
                        variant={'ghost'}
                        className='bg-blue-900 text-white'
                    >
                        Phiên bản chính
                    </Badge>
                )}
            </div>
            <div className="flex items-center gap-1">
                {!isMain && (
                    <Button type="button" variant="outline" size="sm" onClick={onSetMain}>
                        Đặt làm phiên bản chính
                    </Button>
                )}
                <Button
                    type="button" variant="destructive" size="icon"
                    className="text-destructive hover:text-destructive"
                    disabled={!canRemove}
                    onClick={onRemove}
                >
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>
        </CardHeader>

        <CardContent className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="SKU" required>
                    <Input
                        placeholder="VD: IP15PM-256-TIT"
                        className="uppercase"
                        {...register(`variants.${index}.sku`, { required: 'Nhập SKU' })}
                    />
                </FormField>

                <FormField label="Màu sắc (Nếu nhiều màu phân cách bởi dấu ,)" required >
                    <Input
                        placeholder="Vd: Titan tự nhiên, Đen Classis"
                        {...register(`variants.${index}.color`, { required: 'Nhập màu' })}
                    />
                </FormField>

                <FormField label="Bộ nhớ">
                    <Input placeholder="256GB" {...register(`variants.${index}.storage`)} />
                </FormField>

                <FormField label="RAM">
                    <Input placeholder="8GB" {...register(`variants.${index}.ram`)} />
                </FormField>

                <FormField label="Giá gốc (VNĐ)" required>
                    <Input
                        type="number" min={0}
                        {...register(`variants.${index}.price`, {
                            required: 'Nhập giá',
                            valueAsNumber: true,
                            min: { value: 0, message: 'Giá phải >= 0' },
                        })}
                    />
                </FormField>

                <FormField label="Giá khuyến mãi (VNĐ)">
                    <Input
                        type="number" min={0}
                        {...register(`variants.${index}.salePrice`, { valueAsNumber: true })}
                    />
                </FormField>

            {/* <FormField label="Số lượng tồn kho" required>
                <Input
                    type="number" min={0}
                    {...register(`variants.${index}.quantity`, {
                        required: 'Nhập số lượng',
                        valueAsNumber: true,
                        min: { value: 0, message: 'Số lượng phải >= 0' },
                    })}
                />
            </FormField> */}

                <div className="flex items-end gap-2">
                    <span className="text-sm">Đang bán</span>
                    <Controller
                        control={control}
                        name={`variants.${index}.isActive`}
                        render={({ field }) => (
                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                        )}
                    />
                </div>
            </div>

            <Separator />

            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h4 className="font-semibold">Thông số kỹ thuật</h4>
                    <Button
                        type="button" variant="outline" size="sm"
                        onClick={() => appendGroup({ group: '', attributes: [{ key: '', value: '' }] })}
                    >
                        <Plus className="mr-1 h-3.5 w-3.5" /> Thêm nhóm
                    </Button>
                </div>

                {groupFields.length === 0 && (
                    <p className="rounded-md border border-dashed py-6 text-center text-sm text-muted-foreground">
                        Chưa có thông số nào
                    </p>
                )}

                {groupFields.map((g, gi) => (
                    <SpecGroupItem
                        key={g.id}
                        variantIndex={index}
                        groupIndex={gi} 
                        control={control}
                        register={register}
                        onRemoveGroup={() => removeGroup(gi)}
                    />
                ))}
            </div>
        </CardContent>
    </Card>
  );
};

export default VariantItem;