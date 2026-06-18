import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const { customerName, customerPhone, items, total } = data;

    // Create invoices directory if not exists
    const invoicesDir = path.join(process.cwd(), "public", "invoices");
    if (!fs.existsSync(invoicesDir)) {
      fs.mkdirSync(invoicesDir, { recursive: true });
    }

    const filename = `Invoice_${customerName.replace(/[^a-zA-Z0-9]/g, "_")}_${Date.now()}.pdf`;
    const filePath = path.join(invoicesDir, filename);

    // Create PDF
    const doc = new PDFDocument({ margin: 50 });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // Header
    doc.fontSize(20).font("Helvetica-Bold").text("AhikoCell", { align: "left" });
    doc.fontSize(10).font("Helvetica").fillColor("gray").text("INVOICE PESANAN", { align: "left" });
    doc.moveDown();

    // Customer Info
    doc.fillColor("black").fontSize(12).font("Helvetica");
    doc.text(`Nama Pelanggan: ${customerName}`);
    doc.text(`Nomor WhatsApp: ${customerPhone}`);
    doc.text(`Tanggal: ${new Date().toLocaleDateString("id-ID")}`);
    doc.moveDown(2);

    // Table Header
    doc.fontSize(12).font("Helvetica-Bold");
    doc.text("Nama Barang", 50, doc.y, { width: 250, continued: true });
    doc.text("Qty", 300, doc.y, { width: 50, align: "center", continued: true });
    doc.text("Harga", 350, doc.y, { width: 100, align: "right", continued: true });
    doc.text("Subtotal", 450, doc.y, { width: 100, align: "right" });
    doc.moveDown(0.5);
    
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(0.5);

    // Table Items
    doc.font("Helvetica");
    items.forEach((item: any) => {
      const y = doc.y;
      doc.text(item.name, 50, y, { width: 250 });
      doc.text(item.qty.toString(), 300, y, { width: 50, align: "center" });
      
      const priceStr = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(item.price);
      doc.text(priceStr, 350, y, { width: 100, align: "right" });
      
      const subtotalStr = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(item.price * item.qty);
      doc.text(subtotalStr, 450, y, { width: 100, align: "right" });
      
      doc.moveDown(0.5);
    });

    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(1);

    // Total
    doc.font("Helvetica-Bold").fontSize(14);
    const totalStr = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(total);
    doc.text(`Total: ${totalStr}`, { align: "right" });
    
    doc.moveDown(2);
    doc.font("Helvetica").fontSize(10).fillColor("gray").text("Terima kasih telah berbelanja di AhikoCell!", { align: "center" });

    doc.end();

    // Wait for the stream to finish writing
    await new Promise((resolve, reject) => {
      stream.on("finish", resolve);
      stream.on("error", reject);
    });

    return NextResponse.json({ success: true, url: `/invoices/${filename}` });
  } catch (error) {
    console.error("Error generating PDF:", error);
    return NextResponse.json({ success: false, error: "Failed to generate PDF" }, { status: 500 });
  }
}
