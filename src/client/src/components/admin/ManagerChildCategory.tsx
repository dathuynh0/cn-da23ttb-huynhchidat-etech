import { motion } from 'framer-motion'
import type { Category } from '@/types/other';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Edit, Trash } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '../ui/dialog';
import { useCategoryStore } from '@/stores/useCategoryStore';
import { useState } from 'react';
import EditCategory from './EditCategory';


interface ChildCategory {
    onClose: () => void;
    child: Category[]
}

const ManagerChildCategory = ({ child, onClose }: ChildCategory) => {
    const { categoriesAdmin } = useCategoryStore()
    const deleteCategory = useCategoryStore.getState().deleteCategory
    const [parentId] = useState(child[0]?.parentId)
    
    const children = categoriesAdmin.find(c => c._id === parentId)?.children || []
    const [edit, setEdit] = useState<Category | null>(null)

    return (
        <motion.div
            className="fixed inset-0 z-20 flex items-center justify-center bg-black/10 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
        >
            <motion.div
                className="relative flex max-h-[85vh] w-full max-w-2xl flex-col space-y-3 overflow-y-auto rounded-lg bg-white p-4 shadow-lg"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
            >
                <h2 className="text-lg font-bold">Quản lý danh mục con</h2>
                <hr />

                <div className="overflow-x-auto rounded-lg border border-slate-200">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-slate-200 bg-gray-100 text-left font-semibold tracking-wider text-slate-700">
                                <th className="px-5 py-3">Tên danh mục</th>
                                <th className="px-5 py-3">Số sản phẩm</th>
                                <th className="px-5 py-3">Trạng thái</th>
                                <th className="px-5 py-3 text-center">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                children.length !== 0 ?
                                    children.map((c) => {
                                        return (
                                            <tr
                                                key={c._id}
                                                className="border-b border-slate-100 transition-colors last:border-b-0 hover:bg-slate-50"
                                            >
                                                <td className="px-5 py-3 font-medium text-slate-800">{c.name}</td>
                                                <td className="px-5 py-3 text-slate-600">{c.totalProductCount}</td>
                                                <td className="px-5 py-3">
                                                    {
                                                        c.status === 'active' ?
                                                        <Badge variant={'ghost'} className="bg-green-200 text-green-900">Đang hoạt động</Badge> :
                                                        <Badge variant={'ghost'} className="bg-slate-200 text-slate-900">Đang ẩn</Badge>
                                                    }
                                                </td>
                                                <td className="px-5 py-3">
                                                    <div className="flex items-center justify-center gap-2">
                                                        <Button
                                                            onClick={(e) => {
                                                                e.stopPropagation()
                                                                setEdit(c)
                                                            }}
                                                            variant="outline"
                                                            size="icon"
                                                            title="Chỉnh sửa"
                                                            className="h-8 w-8 rounded-lg text-slate-500 hover:bg-amber-100 hover:text-amber-600"
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                        </Button>

                                                        <Dialog>
                                                            <DialogTrigger
                                                                render={
                                                                    <Button
                                                                        variant="outline"
                                                                        size="icon"
                                                                        title="Xóa"
                                                                        className="h-8 w-8 rounded-lg text-slate-500 hover:bg-red-100 hover:text-red-600"
                                                                    >
                                                                        <Trash className="h-4 w-4" />
                                                                    </Button>
                                                                }
                                                            />
                                                            <DialogContent>
                                                                <DialogHeader>
                                                                    <DialogTitle className="text-center">
                                                                        Bạn có muốn xóa danh mục {c.name}?
                                                                    </DialogTitle>
                                                                    <DialogDescription className="text-center">
                                                                        Nếu xóa danh mục sẽ không thể khôi phục.
                                                                    </DialogDescription>
                                                                </DialogHeader>
                                                                <DialogFooter>
                                                                    <DialogClose render={<Button variant="outline">Hủy bỏ</Button>} />
                                                                    <Button
                                                                        variant="ghost"
                                                                        className="bg-red-600 text-white hover:bg-red-700 hover:text-white"
                                                                        type="button"
                                                                        onClick={() => {
                                                                            deleteCategory(c._id)
                                                                        }}
                                                                    >
                                                                        Xóa
                                                                    </Button>
                                                                </DialogFooter>
                                                            </DialogContent>
                                                        </Dialog>
                                                    </div>
                                                </td>
                                            </tr>
                                        )
                                    })
                                :
                                (
                                    <tr>
                                        <td colSpan={4} className="px-5 py-12 text-center text-slate-400">
                                            Chưa có danh mục con nào
                                        </td>
                                    </tr>
                                )
                            }
                        </tbody>
                    </table>
                </div>

                <Button
                    type="button"
                    variant={'outline'}
                    onClick={onClose}
                >
                    Đóng
                </Button>
            </motion.div>
            { edit && <EditCategory current={edit} onClose={() => setEdit(null)}/> }
        </motion.div>
    )
}

export default ManagerChildCategory