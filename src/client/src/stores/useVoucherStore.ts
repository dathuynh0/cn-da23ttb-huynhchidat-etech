import { voucherService } from "@/services/voucherService";
import type { VoucherState } from "@/types/store";
import { toast } from "sonner";
import { create } from "zustand";

export const useVoucherStore = create<VoucherState>((set, get) => ({
    vouchers: [],
    total: 1,
    voucherLoading: false,

    getAllVoucher: async (page) => {
        try {
            const { vouchers, total } = await voucherService.getAllVoucher(page)
            set({ vouchers, total })
        } catch (error) {
            console.error(error)
        }
    },

    getVoucher: async () => {
        try {
            const { vouchers } = await voucherService.getVoucher()

            set({ vouchers })
        } catch (error) {
            console.error(error)
        }
    },

    createVoucher: async (
        code,
        name,
        description,
        disCountType,
        discountValue,
        minOrderValue,
        startDate,
        endDate,
        totalQuantity
    ) => {
        try {
            set({ voucherLoading: true })

            const { message } = await voucherService.createVoucher(
                code,
                name,
                description,
                disCountType,
                discountValue,
                minOrderValue,
                startDate,
                endDate,
                totalQuantity
            )

            toast.success(message)
            return true
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
            return false
        } finally {
            set({ voucherLoading: false })
        }
    },

    updateVoucher: async (
        voucherId,
        code,
        name,
        description,
        disCountType,
        discountValue,
        minOrderValue,
        startDate,
        endDate,
        totalQuantity,
        status
    ) => {
        try {
            set({ voucherLoading: true })

            const { message, voucher } = await voucherService.updateVoucher(
                voucherId,
                code,
                name,
                description,
                disCountType,
                discountValue,
                minOrderValue,
                startDate,
                endDate,
                totalQuantity,
                status
            )

            set((s) => ({
                vouchers: s.vouchers.map(v => v._id === voucher._id ? voucher : v)
            }))
            toast.success(message)
            return true
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
            return false
        } finally {
            set({ voucherLoading: false })
        }
    },

    deleteVoucher: async (voucherId) => {
        try {
            set({ voucherLoading: true })

            const { message } = await voucherService.deleteVoucher(voucherId)

            set((s) => ({
                vouchers: s.vouchers.filter(v => v._id !== voucherId)
            }))
            toast.success(message)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response.data.message)
        } finally {
            set({ voucherLoading: false })
        }
    }
}))