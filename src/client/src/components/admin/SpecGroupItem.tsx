import { useFieldArray, type Control, type UseFormRegister } from 'react-hook-form';
import { Plus, Trash2, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import type { Variant } from '@/types/other'

interface ProductForm {
    _id?: string;
    categoryId: string;
    brandId: string;
    supplierId: string;
    name: string;
    description: string;
    images: FileList | [];
    variants: Variant[];
}


interface Props {
  variantIndex: number;
  groupIndex: number;
  control: Control<ProductForm>;
  register: UseFormRegister<ProductForm>;
  onRemoveGroup: () => void;
}

const SpecGroupItem = ({ variantIndex, groupIndex, control, register, onRemoveGroup }: Props) => {
  const base = `variants.${variantIndex}.specifications.${groupIndex}` as const;
  const { fields, append, remove } = useFieldArray({ control, name: `${base}.attributes` });

  return (
    <div className="rounded-lg border bg-muted/30 p-3 space-y-3">
        <div className="flex items-center gap-2">
            <Input
                className="bg-background font-medium"
                placeholder="Tên nhóm (VD: Màn hình)"
                {...register(`${base}.group`, { required: true })}
            />
            <Button
                type="button" variant="destructive" size="icon"
                className="shrink-0 text-destructive hover:text-destructive"
                onClick={onRemoveGroup}
            >
                <Trash2 className="h-4 w-4" />
            </Button>
        </div>

        <div className="space-y-2 pl-3 border-l-2">
            {fields.map((attr, ai) => (
                <div key={attr.id} className="flex items-center gap-2">
                    <Input
                        className="bg-background"
                        placeholder="Tên (VD: Kích thước)"
                        {...register(`${base}.attributes.${ai}.key`, { required: true })}
                    />
                    <Input
                        className="bg-background"
                        placeholder="Giá trị (VD: 6.7 inch)"
                        {...register(`${base}.attributes.${ai}.value`, { required: true })}
                    />
                    <Button
                        type="button" variant="outline" size="icon" className="shrink-0"
                        title='Xóa'
                        onClick={() => remove(ai)}
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            ))}
            <Button
                type="button" 
                variant="ghost" 
                size="sm"
                className={'bg-blue-900 text-white'}
                onClick={() => append({ key: '', value: '' })}
            >
                <Plus className="mr-1 h-3.5 w-3.5" /> Thêm thuộc tính
            </Button>
        </div>
    </div>
  );
};

export default SpecGroupItem;