import type { Order } from '@/types/other';
import { forwardRef } from 'react';

interface Props {
  data: Order | null;
  formatVND: (value: number) => string;
}

const PrintOrder = forwardRef<HTMLDivElement, Props>(
  ({ data, formatVND }, ref) => {
    if (!data) return

    return (
      <div ref={ref} className="print-receipt">
            <style>{`
            @page { size: A4; margin: 15mm; }
            .print-receipt { font-family: 'Times New Roman', serif; color: #000; font-size: 14px; }
            .print-receipt h1 { text-align: center; font-size: 22px; margin: 8px 0 4px; text-transform: uppercase; }
            .print-receipt .center { text-align: center; }
            .print-receipt table { width: 100%; border-collapse: collapse; margin-top: 16px; }
            .print-receipt th, .print-receipt td { border: 1px solid #000; padding: 6px 8px; }
            .print-receipt th { background: #f0f0f0; }
            .print-receipt .right { text-align: right; }
            .print-receipt .sign { display: flex; justify-content: space-between; margin-top: 48px; text-align: center; }
            .print-receipt .sign div { width: 30%; }
            `}</style>

            <div className="center">
            <strong>CỬA HÀNG CÔNG NGHỆ E TECH</strong>
            <div>Địa chỉ: 126 Nguyễn Thiện Thành, Phường Hòa Thuận, Tỉnh Vĩnh Long - SĐT: 0337937146</div>
            </div>

            <h1>Hóa đơn</h1>
            <div className="center">
            Số: <strong>{data.orderCode}</strong> - Ngày:{' '}
            {new Date(data.createdAt).toLocaleDateString('vi-VN', {
                hour: '2-digit',
                minute: '2-digit',
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
            })}
            </div>

            <p><strong>Khách hàng</strong> {data.shippingAddress.fullName}</p>

            <table>
                <thead>
                    <tr>
                        <th>STT</th>
                        <th>Mã sản phẩm</th>
                        <th>Sản phẩm</th>
                        <th className="right">Màu sắc</th>
                        <th className="right">Số lượng</th>
                        <th className="right">Giá mua</th>
                        <th className="right">Tổng</th>
                    </tr>
                </thead>
                <tbody>
                    {data.items?.map((o, idx) => (
                    <tr key={idx}>
                        <td className="center">{idx + 1}</td>
                        <td>{o.sku}</td>
                        <td>{o.name}</td>
                        <td className="right">{o.color}</td>
                        <td className="right">{o.quantity}</td>
                        <td className="right">{o.price}</td>
                        <td className="right">{formatVND(o.quantity * o.price)}</td>
                    </tr>
                    ))}
                    <tr>
                        <td colSpan={6} className="right"><strong>Tổng tiền</strong></td>
                        <td className="right"><strong>{formatVND(data.totalPrice)}</strong></td>
                    </tr>
                </tbody>
            </table>

            <div className="sign">
                <div><strong>Người lập hóa đơn</strong><br /><em>(Ký, ghi rõ họ tên)</em></div>
                <div><strong>Khách hàng</strong><br /><em>(Ký, ghi rõ họ tên)</em></div>
            </div>
      </div>
    );
  }
);

export default PrintOrder;