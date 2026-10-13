import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { useCategoryStore } from "@/stores/useCategoryStore";
import type { Category } from "@/types/other";
import { Button } from "../ui/button";
import { Field, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { NativeSelect, NativeSelectOption } from "../ui/native-select";

interface EditCategoryProps {
    onClose: () => void;
    current: Category;
}

interface CategoryForm {
    name: string;
    parentId: string;
    description: string;
    image: FileList | null;
    status: string;
}

const EditCategory = ({ current, onClose }: EditCategoryProps) => {
    const updateCategory = useCategoryStore((s) => s.updateCategory);
    const categories = useCategoryStore((s) => s.categories);

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm<CategoryForm>({
        defaultValues: {
            name: current.name || "",
            description: current.description || "",
            image: null,
            parentId: current.parentId || "",
            status: current.status || "active",
        },
    });

    // Xem trước ảnh mới chọn
    const imageFiles = watch("image");
    const [preview, setPreview] = useState<string | null>(null);

    useEffect(() => {
        const file = imageFiles?.[0]
        if (!file) {
            return;
        }
        const url = URL.createObjectURL(file)
        setPreview(url)
    }, [imageFiles]);

    const onSubmit = async (data: CategoryForm) => {
        const { name, description, image, status } = data;

        await updateCategory(current._id, name, description, image, status);
        onClose()
    }

    const currentImage = preview || current.image?.url

    return (
        <motion.div
            className="fixed inset-0 z-20 flex items-center justify-center bg-black/10 p-4 cursor-pointer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
        >
            <motion.div
                className="relative flex max-h-[85vh] w-full max-w-xl flex-col space-y-3 overflow-y-auto rounded-lg bg-white p-4 shadow-lg"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
            >

                <div className="flex items-center justify-between">
                    <h1 className="text-lg font-bold">Cập nhật danh mục: {current.name}</h1>
                    <Button type="button" variant="outline" title="Thoát" onClick={onClose}>
                        <X className="h-4 w-4 text-gray-600" />
                    </Button>
                </div>
                <hr />

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
                    <Field>
                        <FieldLabel htmlFor="categoryName">Tên danh mục</FieldLabel>
                        <Input
                            id="categoryName"
                            {...register("name")}
                        />
                        {errors.name && (
                            <p className="text-sm text-red-500">{errors.name.message}</p>
                        )}
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="parentId">Danh mục cha</FieldLabel>
                        <NativeSelect id="parentId" {...register("parentId")} disabled>
                            <NativeSelectOption value="">- Không có -</NativeSelectOption>
                            {categories
                                ?.filter((c) => c._id !== current._id)
                                .map((c) => (
                                    <NativeSelectOption key={c._id} value={c._id}>
                                        {c.name}
                                    </NativeSelectOption>
                                ))}
                        </NativeSelect>
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="description">Mô tả</FieldLabel>
                        <Textarea id="description" {...register("description")} />
                    </Field>

                    <Field>
                        <FieldLabel htmlFor="status">Trạng thái</FieldLabel>
                        <NativeSelect id="status" {...register("status")}>
                            <NativeSelectOption value="active">Đang hoạt động</NativeSelectOption>
                            <NativeSelectOption value="hidden">Ẩn</NativeSelectOption>
                        </NativeSelect>
                    </Field>

                    <Field>
                        <div className="flex items-center justify-between gap-2">
                            <FieldLabel htmlFor="image" className="w-full">
                                Hình ảnh danh mục
                            </FieldLabel>
                            <Input id="image" type="file" accept="image/*" {...register("image")} />
                        </div>
                        {currentImage && (
                            <img
                                src={currentImage}
                                alt="Ảnh danh mục"
                                className="mx-auto max-h-60 max-w-xs border object-cover"
                            />
                        )}
                    </Field>
                    <hr />
                    <div className="flex items-center gap-2">
                        <Button type="button" variant="outline" onClick={onClose}>
                            Thoát
                        </Button>
                        <Button
                            type="submit"
                            className="bg-blue-900 text-white hover:bg-blue-800"
                        >
                            Cập nhật
                        </Button>
                    </div>
                </form>
            </motion.div>
        </motion.div>
    );
};

export default EditCategory;