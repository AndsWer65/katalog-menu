"use client";
import React, { useState } from "react";
import { X, Banknote, QrCode, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cartStore"; 
import { supabase } from "@/lib/supabase";       

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  nomorMeja: string;
}

export default function CheckoutModal({ isOpen, onClose, nomorMeja }: CheckoutModalProps) {
  const router = useRouter();
  const { items, clearCart } = useCartStore();
  
  const [nama, setNama] = useState("");
  const [catatan, setCatatan] = useState("");
  const [metodePembayaran, setMetodePembayaran] = useState<"TUNAI" | "QRIS">("TUNAI");
  const [isLoading, setIsLoading] = useState(false);

  const totalHarga = items.reduce((total, item) => total + item.harga * item.qty, 0);

  if (!isOpen) return null;

  const handleCheckout = async () => {
    if (!nama.trim()) return alert("Silakan masukkan nama Anda!");
    if (items.length === 0) return alert("Keranjang belanja kosong!");

    setIsLoading(true);

    try {
      // PENGAMAN MUTLAK: Cegah null masuk ke Supabase
      const finalTableNumber = nomorMeja ? nomorMeja : "Bawa Pulang";

      // 1. Simpan pesanan ke Supabase (Status awal: unpaid)
      const { data: pesananBaru, error } = await supabase
        .from('orders')
        .insert({
          customer_name: nama,
          table_number: finalTableNumber, // Menggunakan pengaman mutlak
          items: items,
          total_price: totalHarga,
          payment_method: metodePembayaran,
          payment_status: 'unpaid',
          status: 'pending',
          notes: catatan
        })
        .select()
        .single();

      if (error) throw new Error(error.message);

      // 2. JIKA TUNAI -> Langsung ke halaman pelacakan status
      if (metodePembayaran === 'TUNAI') {
        clearCart();
        router.push(`/status/${pesananBaru.id}`);
        return;
      }

      // 3. JIKA QRIS -> Minta Token ke API Midtrans & Tampilkan Popup
      if (metodePembayaran === 'QRIS') {
        const response = await fetch('/api/payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            order_id: pesananBaru.id,
            total_price: pesananBaru.total_price,
            customer_name: pesananBaru.customer_name,
          })
        });

        const dataPayment = await response.json();

        if (!response.ok) {
          throw new Error(dataPayment.error || "Gagal menghubungi gerbang pembayaran.");
        }

        if (dataPayment.token) {
          // Panggil popup Midtrans Snap
          (window as any).snap.pay(dataPayment.token, {
            onSuccess: function () {
              clearCart();
              router.push(`/status/${pesananBaru.id}`);
            },
            onPending: function () {
              clearCart();
              router.push(`/status/${pesananBaru.id}`);
            },
            onError: function () {
              alert("Pembayaran gagal. Silakan coba lagi.");
              setIsLoading(false);
            },
            onClose: function () {
              alert("Anda menutup halaman pembayaran sebelum transaksi selesai.");
              setIsLoading(false);
            }
          });
        }
      }
    } catch (err: any) {
      console.error(err);
      alert("Gagal memproses pesanan: " + err.message);
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#18181B] border border-zinc-800 w-full max-w-md rounded-3xl overflow-hidden shadow-2xl relative">
        
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-zinc-800/50">
          <h2 className="text-xl font-bold text-amber-500">Konfirmasi Pesanan</h2>
          <button 
            type="button"
            onClick={onClose}
            disabled={isLoading}
            aria-label="Tutup"
            title="Tutup"
            className="p-2 rounded-full bg-zinc-900 text-zinc-400 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-zinc-500 tracking-widest uppercase">Nama Pemesan</label>
            <input 
              type="text" 
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Masukkan nama Anda..."
              disabled={isLoading}
              className="w-full bg-[#09090B] border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500/50 transition-colors"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-zinc-500 tracking-widest uppercase">Catatan (Opsional)</label>
            <textarea 
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Misal: Esnya sedikit saja..."
              disabled={isLoading}
              rows={2}
              className="w-full bg-[#09090B] border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-amber-500/50 transition-colors resize-none"
            />
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-bold text-zinc-500 tracking-widest uppercase">Metode Pembayaran</label>
            <div className="grid grid-cols-2 gap-3">
              
              <button
                onClick={() => setMetodePembayaran("TUNAI")}
                disabled={isLoading}
                className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all duration-200 ${
                  metodePembayaran === "TUNAI" 
                    ? "border-amber-500 bg-amber-500/10 text-amber-500" 
                    : "border-zinc-800 bg-[#09090B] text-zinc-500 hover:border-zinc-700"
                }`}
              >
                <Banknote size={28} className="mb-2" />
                <span className="text-sm font-bold">Tunai Kasir</span>
              </button>

              <button
                onClick={() => setMetodePembayaran("QRIS")}
                disabled={isLoading}
                className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all duration-200 ${
                  metodePembayaran === "QRIS" 
                    ? "border-amber-500 bg-amber-500/10 text-amber-500" 
                    : "border-zinc-800 bg-[#09090B] text-zinc-500 hover:border-zinc-700"
                }`}
              >
                <QrCode size={28} className="mb-2" />
                <span className="text-sm font-bold">QRIS / Online</span>
              </button>

            </div>
          </div>
        </div>

        {/* Footer / Tombol Checkout */}
        <div className="p-6 pt-0">
          <button 
            type="button"
            onClick={handleCheckout}
            disabled={isLoading}
            className="w-full bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black rounded-2xl px-6 py-4 flex items-center justify-between transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <span className="flex items-center justify-center w-full gap-2">
                <Loader2 size={20} className="animate-spin" /> 
                Memproses...
              </span>
            ) : (
              <>
                <span>Pesan Sekarang</span>
                <span>Rp {totalHarga.toLocaleString('id-ID')}</span>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}