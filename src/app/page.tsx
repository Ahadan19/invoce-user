import InvoiceForm from "@/components/InvoiceForm";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 tracking-tight mb-4">
            AhikoCell Invoice
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            Buat dan kirim tagihan ke pelanggan Anda dengan mudah, cepat, dan langsung via WhatsApp.
          </p>
        </div>
        
        <InvoiceForm />
      </div>
    </main>
  );
}
