import InvoiceForm from "@/components/InvoiceForm";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 tracking-tight mb-4">
            Aplikasi Invoice
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            Buat dan kirim tagihan ke pelanggan Anda dengan mudah, cepat, dan langsung via WhatsApp.
          </p>
        </div>
        
        <InvoiceForm />

        <footer className="mt-16 text-center text-slate-500 text-sm space-y-3 border-t border-slate-200 pt-8">
          <p>
            crafted by:{" "}
            <a 
              href="https://www.instagram.com/ahadandiko/" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-blue-600 hover:text-blue-800 hover:underline font-semibold transition-colors"
            >
              @ahadandiko
            </a>
          </p>
          <p>
            <a 
              href="https://chat.whatsapp.com/LrOU12Sx91HHSE3OjKe68Z" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="inline-flex items-center gap-1.5 text-emerald-600 hover:text-emerald-700 hover:underline font-semibold transition-colors bg-emerald-50 px-4 py-2 rounded-full"
            >
              📱 Akses reseller produk digital gratis AhikoCell
            </a>
          </p>
        </footer>
      </div>
    </main>
  );
}
