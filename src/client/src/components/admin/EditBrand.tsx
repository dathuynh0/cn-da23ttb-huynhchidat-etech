import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { Button } from "../ui/button";
import { Field, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { NativeSelect, NativeSelectOption } from "../ui/native-select";
import type { Brand } from "@/types/other";
import { useBrandStore } from "@/stores/useBrandStore";

interface EditBrandProps {
    onClose: () => void;
    current: Brand;
}

interface BrandForm {
    name: string;
    description: string;
    logo: FileList | null;
    status: string;
}

const EditBrand = ({ current, onClose }: EditBrandProps) => {
    const updateBrand = useBrandStore((s) => s.updateBrand);

    const {
        register,
        handleSubmit,
        watch
    } = useForm<BrandForm>({
        defaultValues: {
            name: current.name || "",
            description: current.description || "",
            logo: null,
            status: current.status || "active",
        },
    });

    // Xem trước ảnh mới chọn
    const imageFiles = watch("logo");
    const [preview, setPreview] = useState<string | null>(null);

    useEffect(() => {
        const file = imageFiles?.[0]
        if (!file) {
            return;
        }
        const url = URL.createObjectURL(file)
        setPreview(url)
    }, [imageFiles]);

    const onSubmit = async (data: BrandForm) => {
        const { name, description, logo, status } = data;
        await updateBrand(current._id, name, description, logo, status);
        onClose()
    }

    const currentLogo = preview || current.logo?.url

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
                    <h1 className="text-lg font-bold">Cập nhật thương hiệu: {current.name}</h1>
                    <Button type="button" variant="outline" title="Thoát" onClick={onClose}>
                        <X className="h-4 w-4 text-gray-600" />
                    </Button>
                </div>
                <hr />

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
                    <Field>
                        <FieldLabel htmlFor="brandName">Tên thương hiệu</FieldLabel>
                        <Input
                            id="brandName"
                            {...register("name")}
                        />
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
                            <FieldLabel htmlFor="logo" className="w-full">
                                Logo thương hiệu
                            </FieldLabel>
                            <Input id="logo" type="file" accept="image/*" {...register("logo")} />
                        </div>
                        {currentLogo && (
                            <img
                                src={currentLogo}
                                alt="Ảnh thương hiệu"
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

export default EditBrand