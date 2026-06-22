"use client";

import { useState } from "react";
import { Plus, Trash2, Send, FileText } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface InvoiceItem {
  id: string;
  name: string;
  qty: number;
  price: number;
}

export default function InvoiceForm() {
  const [storeName, setStoreName] = useState("AhikoCell");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: crypto.randomUUID(), name: "", qty: 1, price: 0 },
  ]);

  const handleAddItem = () => {
    setItems([
      ...items,
      { id: crypto.randomUUID(), name: "", qty: 1, price: 0 },
    ]);
  };

  const handleRemoveItem = (id: string) => {
    if (items.length === 1) return; // Sisakan minimal 1 baris
    setItems(items.filter((item) => item.id !== id));
  };

  const handleItemChange = (
    id: string,
    field: keyof InvoiceItem,
    value: string | number
  ) => {
    setItems(
      items.map((item) => {
        if (item.id === id) {
          return { ...item, [field]: value };
        }
        return item;
      })
    );
  };

  const calculateTotal = () => {
    return items.reduce((total, item) => total + item.qty * item.price, 0);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const validateForm = () => {
    if (!storeName || !customerName || !customerPhone || items.some((i) => !i.name)) {
      alert("Mohon lengkapi semua data (Nama Toko, Nama Pelanggan, Nomor WA, dan Nama Barang)!");
      return false;
    }
    return true;
  };

  const generatePDF = () => {
    if (!validateForm()) return;

    setIsGenerating(true);
    const total = calculateTotal();

    try {
      const doc = new jsPDF();
      
      // Header
      doc.setFontSize(20);
      doc.setFont("helvetica", "bold");
      doc.text(storeName, 14, 22);
      
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100);
      doc.text("INVOICE PESANAN", 14, 30);
      
      // Customer Info
      doc.setTextColor(0);
      doc.setFontSize(12);
      doc.text(`Nama Pelanggan: ${customerName}`, 14, 45);
      doc.text(`Nomor WhatsApp: ${customerPhone}`, 14, 52);
      doc.text(`Tanggal: ${new Date().toLocaleDateString("id-ID")}`, 14, 59);
      
      // Table Data
      const tableColumn = ["Nama Barang", "Qty", "Harga", "Subtotal"];
      const tableRows = items.map((item) => [
        item.name,
        item.qty.toString(),
        formatCurrency(item.price),
        formatCurrency(item.price * item.qty),
      ]);
      
      autoTable(doc, {
        startY: 70,
        head: [tableColumn],
        body: tableRows,
        theme: "grid",
        styles: { font: "helvetica" },
        headStyles: { fillColor: [41, 128, 185] },
      });
      
      const finalY = (doc as any).lastAutoTable.finalY || 70;
      
      // Total
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text(`Total: ${formatCurrency(total)}`, 14, finalY + 15);
      
      // Footer
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(100);
      doc.text(`Terima kasih telah berbelanja di ${storeName}!`, doc.internal.pageSize.getWidth() / 2, finalY + 30, { align: "center" });
      
      // Save and open
      const filename = `Invoice_${customerName.replace(/[^a-zA-Z0-9]/g, "_")}_${Date.now()}.pdf`;
      doc.save(filename);
      
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Terjadi kesalahan saat membuat PDF.");
    } finally {
      setIsGenerating(false);
    }
  };

  const sendWhatsApp = () => {
    if (!validateForm()) return;

    const total = calculateTotal();

    let phone = customerPhone.replace(/\D/g, "");
    if (phone.startsWith("0")) {
      phone = "62" + phone.slice(1);
    }

    let message = `INVOICE PESANAN \n`;
    message += `${storeName}\n`;
    message += `hai kak, ${customerName}\n\n`;
    message += ` ────────────────── \n`;

    items.forEach((item, index) => {
      if (index === 0) {
        message += ` Rincian Pesanan: ${index + 1}. ${item.name}\n`;
      } else {
        message += `                  ${index + 1}. ${item.name}\n`;
      }
      message += `> ${item.qty} x ${formatCurrency(item.price)} = ${formatCurrency(
        item.qty * item.price
      )}\n`;
    });

    message += ` ────────────────── \n\n`;
    message += `TOTAL BAYAR: ${formatCurrency(total)}\n\n`;
    message += ` ────────────────── \n`;
    message += `Terima kasih telah berbelanja di ${storeName}`;

    const encodedMessage = encodeURIComponent(message);
    const waUrl = `https://wa.me/${phone}?text=${encodedMessage}`;

    window.open(waUrl, "_blank");
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-6 md:p-8 bg-white/70 backdrop-blur-md rounded-3xl shadow-xl border border-gray-100">
      <div className="mb-8 border-b border-gray-200 pb-6">
        <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Informasi Umum</h2>
        <p className="text-gray-500 text-sm mt-1">Masukkan nama toko dan informasi pelanggan yang akan menerima invoice.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Nama Toko</label>
            <input
              type="text"
              placeholder="Contoh: Toko Berkah"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Nama Pelanggan</label>
            <input
              type="text"
              placeholder="Contoh: Budi Santoso"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Nomor WhatsApp</label>
            <input
              type="text"
              placeholder="Contoh: 081234567890"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
          </div>
        </div>
      </div>

      <div className="mb-8">
        <div className="flex justify-between items-end mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Daftar Pesanan</h2>
            <p className="text-gray-500 text-sm mt-1">Tambahkan item barang atau jasa.</p>
          </div>
        </div>

        {/* Header untuk Desktop */}
        <div className="hidden md:grid md:grid-cols-12 gap-4 px-2 mb-2 text-sm font-medium text-gray-500 uppercase tracking-wider">
          <div className="col-span-5">Nama Barang</div>
          <div className="col-span-2">Kuantitas</div>
          <div className="col-span-3">Harga Satuan</div>
          <div className="col-span-2 text-center">Aksi</div>
        </div>

        <div className="space-y-4">
          {items.map((item, index) => (
            <div
              key={item.id}
              className="grid grid-cols-1 md:grid-cols-12 gap-4 bg-gray-50 p-4 md:p-2 rounded-2xl md:bg-transparent md:border-b md:border-gray-100 md:rounded-none items-center group transition-all"
            >
              <div className="col-span-1 md:col-span-5 space-y-1 md:space-y-0">
                <label className="text-xs font-medium text-gray-500 md:hidden">Nama Barang</label>
                <input
                  type="text"
                  placeholder="Nama Barang/Jasa"
                  value={item.name}
                  onChange={(e) => handleItemChange(item.id, "name", e.target.value)}
                  className="w-full px-4 py-3 md:py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white transition-all"
                />
              </div>
              <div className="col-span-1 md:col-span-2 space-y-1 md:space-y-0">
                <label className="text-xs font-medium text-gray-500 md:hidden">Kuantitas</label>
                <input
                  type="number"
                  min="1"
                  value={item.qty || ""}
                  onChange={(e) => handleItemChange(item.id, "qty", parseInt(e.target.value) || 0)}
                  className="w-full px-4 py-3 md:py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white transition-all text-center md:text-left"
                />
              </div>
              <div className="col-span-1 md:col-span-3 space-y-1 md:space-y-0 relative">
                <label className="text-xs font-medium text-gray-500 md:hidden">Harga Satuan</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-medium">Rp</span>
                  <input
                    type="number"
                    min="0"
                    value={item.price || ""}
                    onChange={(e) => handleItemChange(item.id, "price", parseInt(e.target.value) || 0)}
                    className="w-full pl-10 pr-4 py-3 md:py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white transition-all"
                  />
                </div>
              </div>
              <div className="col-span-1 md:col-span-2 flex justify-end md:justify-center mt-2 md:mt-0">
                <button
                  onClick={() => handleRemoveItem(item.id)}
                  disabled={items.length === 1}
                  className="p-3 md:p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                  title="Hapus baris"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={handleAddItem}
          className="mt-6 flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100 px-5 py-2.5 rounded-xl transition-all"
        >
          <Plus className="w-4 h-4" /> Tambah Baris
        </button>
      </div>

      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 md:p-8 rounded-3xl border border-blue-100 mt-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <p className="text-sm font-semibold text-blue-600 mb-1 uppercase tracking-wider">Total Tagihan</p>
            <p className="text-4xl font-black text-gray-900 tracking-tight">
              {formatCurrency(calculateTotal())}
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <button
              onClick={generatePDF}
              disabled={isGenerating}
              className="flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-blue-700 border border-blue-200 disabled:opacity-70 px-6 py-4 rounded-2xl font-bold text-lg shadow-sm hover:shadow-md transform hover:-translate-y-0.5 transition-all active:scale-95"
            >
              {isGenerating ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Proses...
                </span>
              ) : (
                <>
                  <FileText className="w-5 h-5" />
                  Simpan PDF
                </>
              )}
            </button>
            
            <button
              onClick={sendWhatsApp}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-4 rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all active:scale-95"
            >
              <Send className="w-5 h-5" />
              Kirim WA
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
