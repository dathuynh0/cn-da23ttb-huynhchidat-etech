import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Spinner } from "@/components/ui/spinner"
import { useAuthStore } from "@/stores/useAuthStore"
import { useUserStore } from "@/stores/useUserStore"
import type { User } from "@/types/user"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"

const defaultAddress = {
    province: '',
    ward: '',
    detail: ''
}

type Option = { code: number; name: string };
const API = "https://provinces.open-api.vn/api/v2"

const ProfileIndex = () => {
    const user = useAuthStore(s => s.user)
    const updateProfile = useUserStore(s => s.updateProfile)
    const userLoading = useUserStore(s => s.userLoading)

    const { register, handleSubmit, watch, setValue, getValues, reset } = useForm<User>()

    // console.log(user);

    const [provinces, setProvinces] = useState<Option[]>([]);
    const [wards, setWards] = useState<Option[]>([]);

    const provinceName = watch("address.province");
    const provinceCode = provinces.find((p) => p.name === provinceName)?.code;

    useEffect(() => {
        if (!user) return;
        reset({
            fullName: user.fullName || '',
            email: user.email || '',
            phone: user.phone || '',
            address: user.address || defaultAddress,
        });
    }, [user, reset]);

    useEffect(() => {
            fetch(`${API}/p/`)
            .then((res) => res.json())
            .then(setProvinces)
            .catch(console.error);
        }, []);
    
    useEffect(() => {
        setWards([]);
        if (!provinceCode) return;
    
        let ignore = false;
        fetch(`${API}/p/${provinceCode}?depth=2`)
            .then((res) => res.json())
            .then((data) => {
            if (!ignore) setWards(data.wards ?? []);
            })
            .catch(console.error);
    
        return () => {
            ignore = true;
        };
    }, [provinceCode]);

    useEffect(() => {
        if (provinces.length === 0) return;
        setValue("address.province", getValues("address.province"));
    }, [provinces, setValue, getValues]);

    // Tải xã xong thì gán lại giá trị xã đã lưu
    useEffect(() => {
        if (wards.length === 0) return;
        setValue("address.ward", getValues("address.ward"));
    }, [wards, setValue, getValues])

    useEffect(() => {
        document.title = 'Thông tin tài khoản'
    }, [])

    const onSubmit = (data: User) => {
        const { fullName, phone, address } = data
        updateProfile(fullName, phone, address)
    }

    return (
        <section className="bg-white shadow-md p-6 space-y-4">
            <h1 className="text-lg font-bold">Thông tin cá nhân</h1>

            <form onSubmit={handleSubmit(onSubmit)} action="" className="space-y-4">
                <div className="flex items-center gap-4">
                    <Field>
                        <FieldLabel>Tên hiển thị</FieldLabel>
                        <Input {...register('fullName')}/>
                    </Field>
                    <Field>
                        <FieldLabel>Số điện thoại</FieldLabel>
                        <Input {...register('phone')}/>
                    </Field>
                </div>

                <Field>
                    <FieldLabel>Email</FieldLabel>
                    <Input {...register('email')} type="email" disabled/>
                </Field>

                <div className="flex items-center gap-4">
                    <Field>
                        <FieldLabel>Tỉnh / Thành phố</FieldLabel>
                        <NativeSelect
                            className="w-full"
                            {...register("address.province", {
                                onChange: () => setValue("address.ward", ""), // đổi tỉnh thì reset xã
                            })}
                            >
                                <NativeSelectOption value="">Chọn tỉnh / thành phố</NativeSelectOption>
                                {provinces.map((p) => (
                                    <NativeSelectOption key={p.code} value={p.name}>
                                        {p.name}
                                    </NativeSelectOption>
                                ))}
                        </NativeSelect>
                    </Field>
                    <Field>
                        <FieldLabel>Xã / Phường</FieldLabel>
                        <NativeSelect
                            className="w-full"
                            {...register("address.ward")}
                            disabled={!provinceCode}
                        >
                            <NativeSelectOption value="">
                                - Chọn xã / Phường -
                            </NativeSelectOption>
                            {wards.map((w) => (
                                <NativeSelectOption key={w.code} value={w.name}>
                                    {w.name}
                                </NativeSelectOption>
                            ))}
                        </NativeSelect>
                    </Field>
                </div>

                <Field>
                    <FieldLabel>Số nhà, tên đường</FieldLabel>
                    <Input {...register('address.detail')} type="text" placeholder="Số 123 Nguyễn Văn Cừ"/>
                </Field>

                <Button
                    type="submit"
                    variant={'ghost'}
                    size='lg'
                    className={'bg-blue-900 text-white'}
                >
                    { userLoading ? <span className="flex items-center gap-2"><Spinner/> Đang xử lý</span> : 'Cập nhật thông tin'}
                </Button>
            </form>
        </section>
    )
}

export default ProfileIndex