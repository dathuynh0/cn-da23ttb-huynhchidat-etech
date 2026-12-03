import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { TopCustomer } from "@/types/other";

interface TopCustomersTableProps {
  customers: TopCustomer[];
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value);

export function TopCustomersTable({ customers }: TopCustomersTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Khách hàng mua nhiều</CardTitle>
        <CardDescription>
            Top khách hàng theo tổng chi tiêu
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead className="w-12">#</TableHead>
                    <TableHead>Khách hàng</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead className="text-right">Số đơn</TableHead>
                    <TableHead className="text-right">Tổng chi tiêu</TableHead>
                </TableRow>
            </TableHeader>
          <TableBody>
            {customers.length === 0 ? (
                <TableRow>
                <TableCell
                    colSpan={5}
                    className="h-24 text-center text-muted-foreground"
                >
                    Chưa có dữ liệu
                </TableCell>
                </TableRow>
            ) : (
                customers
                .filter((item) => item.user?.[0])
                .map((item, index) => {
                    const user = item.user[0];
                    return (
                    <TableRow key={item._id}>
                        <TableCell className="font-medium">{index + 1}</TableCell>
                        <TableCell>{user.fullName}</TableCell>
                        <TableCell className="text-muted-foreground">
                            {user.email}
                        </TableCell>
                        <TableCell className="text-right">{item.totalOrders}</TableCell>
                        <TableCell className="text-right font-semibold">
                            {formatCurrency(item.totalSpent)}
                        </TableCell>
                    </TableRow>
                    );
                })
            )}
            </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}