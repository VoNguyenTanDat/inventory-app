const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');

const exportItemsToExcel = async (items) => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Vật dụng');

  sheet.columns = [
    { header: 'STT', key: 'stt', width: 6 },
    { header: 'Tên vật dụng', key: 'name', width: 30 },
    { header: 'Danh mục', key: 'category', width: 20 },
    { header: 'Vị trí', key: 'location', width: 20 },
    { header: 'Số lượng', key: 'quantity', width: 12 },
    { header: 'Đơn vị', key: 'unit', width: 10 },
    { header: 'Ngưỡng cảnh báo', key: 'minQuantity', width: 18 },
    { header: 'Trạng thái', key: 'status', width: 14 },
    { header: 'Ngày tạo', key: 'createdAt', width: 18 },
  ];

  // Style header row
  sheet.getRow(1).eachCell(cell => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2563EB' } };
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
  });
  sheet.getRow(1).height = 28;

  items.forEach((item, i) => {
    let status = 'Còn hàng';
    if (item.quantity === 0) status = 'Hết hàng';
    else if (item.quantity <= item.minQuantity) status = 'Sắp hết';

    const row = sheet.addRow({
      stt: i + 1,
      name: item.name,
      category: item.category ? item.category.name : '—',
      location: item.location ? item.location.name : '—',
      quantity: item.quantity,
      unit: item.unit,
      minQuantity: item.minQuantity,
      status,
      createdAt: new Date(item.createdAt).toLocaleDateString('vi-VN'),
    });

    // Color low stock rows
    if (item.quantity === 0) {
      row.getCell('status').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } };
      row.getCell('status').font = { color: { argb: 'FF991B1B' } };
    } else if (item.quantity <= item.minQuantity) {
      row.getCell('status').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF9C3' } };
      row.getCell('status').font = { color: { argb: 'FF854D0E' } };
    } else {
      row.getCell('status').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDCFCE7' } };
      row.getCell('status').font = { color: { argb: 'FF166534' } };
    }

    // Zebra striping
    if (i % 2 === 1) {
      row.eachCell(cell => {
        if (!cell.fill || cell.fill.fgColor?.argb === 'FFFFFFFF') {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF9FAFB' } };
        }
      });
    }
  });

  // Border all cells
  sheet.eachRow(row => {
    row.eachCell(cell => {
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        bottom: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        left: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        right: { style: 'thin', color: { argb: 'FFE5E7EB' } },
      };
    });
  });

  return workbook;
};

const exportTransactionsToExcel = async (transactions) => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Giao dịch');

  sheet.columns = [
    { header: 'STT', key: 'stt', width: 6 },
    { header: 'Loại', key: 'type', width: 10 },
    { header: 'Vật dụng', key: 'item', width: 25 },
    { header: 'Số lượng', key: 'quantity', width: 12 },
    { header: 'Đơn vị', key: 'unit', width: 10 },
    { header: 'Tồn trước', key: 'before', width: 12 },
    { header: 'Tồn sau', key: 'after', width: 12 },
    { header: 'Người thực hiện', key: 'user', width: 20 },
    { header: 'Ghi chú', key: 'note', width: 25 },
    { header: 'Thời gian', key: 'createdAt', width: 20 },
  ];

  sheet.getRow(1).eachCell(cell => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2563EB' } };
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
  });
  sheet.getRow(1).height = 28;

  transactions.forEach((t, i) => {
    const row = sheet.addRow({
      stt: i + 1,
      type: t.type === 'in' ? 'Nhập kho' : 'Xuất kho',
      item: t.item ? t.item.name : '—',
      quantity: t.quantity,
      unit: t.item ? t.item.unit : '—',
      before: t.quantityBefore,
      after: t.quantityAfter,
      user: t.user ? t.user.name : '—',
      note: t.note || '—',
      createdAt: new Date(t.createdAt).toLocaleString('vi-VN'),
    });

    const typeCell = row.getCell('type');
    if (t.type === 'in') {
      typeCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDCFCE7' } };
      typeCell.font = { color: { argb: 'FF166534' } };
    } else {
      typeCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } };
      typeCell.font = { color: { argb: 'FF991B1B' } };
    }
  });

  sheet.eachRow(row => {
    row.eachCell(cell => {
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        bottom: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        left: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        right: { style: 'thin', color: { argb: 'FFE5E7EB' } },
      };
    });
  });

  return workbook;
};

const exportItemsToPDF = (items, res) => {
  const doc = new PDFDocument({ margin: 40, size: 'A4' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename=inventory-items.pdf');
  doc.pipe(res);

  // Title
  doc.fontSize(18).fillColor('#1e3a8a').text('DANH SÁCH VẬT DỤNG', { align: 'center' });
  doc.fontSize(10).fillColor('#6b7280')
    .text(`Xuất ngày: ${new Date().toLocaleString('vi-VN')}`, { align: 'center' });
  doc.moveDown(1);

  // Table header
  const tableTop = doc.y;
  const colWidths = [30, 160, 90, 90, 55, 40, 70];
  const headers = ['STT', 'Tên vật dụng', 'Danh mục', 'Vị trí', 'Số lượng', 'ĐVT', 'Trạng thái'];
  let x = 40;

  doc.rect(40, tableTop, 515, 22).fill('#2563eb');
  doc.fillColor('#ffffff').fontSize(9);
  headers.forEach((h, i) => {
    doc.text(h, x + 4, tableTop + 6, { width: colWidths[i], align: 'center' });
    x += colWidths[i];
  });

  // Table rows
  items.forEach((item, idx) => {
    const y = tableTop + 22 + idx * 20;
    if (y > 750) {
      doc.addPage();
    }

    const bgColor = idx % 2 === 0 ? '#ffffff' : '#f9fafb';
    doc.rect(40, y, 515, 20).fill(bgColor);

    let status = 'Còn hàng';
    let statusColor = '#166534';
    if (item.quantity === 0) { status = 'Hết hàng'; statusColor = '#991b1b'; }
    else if (item.quantity <= item.minQuantity) { status = 'Sắp hết'; statusColor = '#854d0e'; }

    const rowData = [
      String(idx + 1),
      item.name,
      item.category ? item.category.name : '—',
      item.location ? item.location.name : '—',
      String(item.quantity),
      item.unit,
      status,
    ];

    x = 40;
    doc.fontSize(8);
    rowData.forEach((val, i) => {
      doc.fillColor(i === 6 ? statusColor : '#374151')
        .text(val, x + 4, y + 5, { width: colWidths[i] - 4, align: i === 0 ? 'center' : 'left' });
      x += colWidths[i];
    });

    // Row border
    doc.rect(40, y, 515, 20).stroke('#e5e7eb');
  });

  // Summary
  doc.moveDown(2);
  doc.fontSize(9).fillColor('#374151')
    .text(`Tổng số vật dụng: ${items.length}`, 40)
    .text(`Sắp hết hàng: ${items.filter(i => i.quantity > 0 && i.quantity <= i.minQuantity).length}`)
    .text(`Hết hàng: ${items.filter(i => i.quantity === 0).length}`);

  doc.end();
};

module.exports = { exportItemsToExcel, exportTransactionsToExcel, exportItemsToPDF };
