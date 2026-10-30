import type { ImportReceipt } from '@/types/other';
import { forwardRef } from 'react';

interface Props {
  data: ImportReceipt | null;
  formatVND: (value: number) => string;
}

const PrintImport = forwardRef<HTMLDivElement, Props>(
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

            <h1>Phiếu nhập kho</h1>
            <div className="center">
            Số: <strong>{data.code}</strong> - Ngày:{' '}
            {new Date(data.createdAt).toLocaleDateString('vi-VN', {
                hour: '2-digit',
                minute: '2-digit',
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
            })}
            </div>

            <p><strong>Nhà cung cấp:</strong> {data.supplierId?.name}</p>

            <table>
                <thead>
                    <tr>
                        <th>STT</th>
                        <th>Phiên bản</th>
                        <th>Màu</th>
                        <th className="right">Số lượng</th>
                        <th className="right">Giá nhập</th>
                        <th className="right">Thành tiền</th>
                    </tr>
                </thead>
                <tbody>
                    {data.items?.map((it, idx) => (
                    <tr key={idx}>
                        <td className="center">{idx + 1}</td>
                        <td>{it.sku}</td>
                        <td>{it.color}</td>
                        <td className="right">{it.quantity}</td>
                        <td className="right">{formatVND(it.importPrice)}</td>
                        <td className="right">{formatVND(it.quantity * it.importPrice)}</td>
                    </tr>
                    ))}
                    <tr>
                        <td colSpan={5} className="right"><strong>Tổng tiền</strong></td>
                        <td className="right"><strong>{formatVND(data.total)}</strong></td>
                    </tr>
                </tbody>
            </table>

            {data.note && <p><em>Ghi chú: {data.note}</em></p>}

            <div className="sign">
                <div><strong>Người lập phiếu</strong><br /><em>(Ký, ghi rõ họ tên)</em></div>
                <div><strong>Người giao hàng</strong><br /><em>(Ký, ghi rõ họ tên)</em></div>
            </div>
      </div>
    );
  }
);

export default PrintImport;