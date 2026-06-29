"use client";
import React, { useEffect, useState, use } from "react";
import { supabase } from "@/lib/supabase";
import { CheckCircle2, Clock, Coffee, ArrowLeft, XCircle, Banknote } from "lucide-react";
import Link from "next/link";

export default function StatusPage({ params }: { params: Promise<{ order_id: string }> }) {
  const { order_id } = use(params);
  const [order, setOrder] = useState<Record<string, any> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('id', order_id)
        .single();
      
      if (data) setOrder(data);
      setLoading(false);
    };

    fetchOrder();

    const channel = supabase
      .channel('custom-all-channel')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${order_id}` },
        (payload) => {
          setOrder(payload.new); 
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [order_id]);

  if (loading) return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center">
      <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-amber-500 mb-4"></div>
      <p className="text-zinc-500 text-xs font-bold uppercase tracking-widest">Melacak Pesanan...</p>
    </div>
  );

  if (!order) return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-6 text-center">
      <XCircle size={60} className="text-zinc-700 mb-4" />
      <h1 className="text-xl font-bold">Pesanan Tidak Ditemukan</h1>
      <p className="text-zinc-500 text-sm mt-2">Pastikan tautan yang Anda buka sudah benar.</p>
      <Link href="/" className="mt-8 px-6 py-2 bg-zinc-900 border border-zinc-800 rounded-full text-amber-500 flex items-center gap-2 font-bold hover:bg-zinc-800 transition-colors">
        <ArrowLeft size={18} /> Kembali ke Awal
      </Link>
    </div>
  );

  // LOGIKA BARU: Mengecek seluruh objek order, bukan cuma statusnya
  const getStatusStyle = (orderData: Record<string, any>) => {
    // 1. Cek apakah dibatalkan
    if (orderData.status === "cancelled") {
      return { label: "Pesanan Dibatalkan", color: "text-red-500", icon: <XCircle size={40} className="text-red-500" /> };
    }
    
    // 2. Cek apakah Tunai & Belum Bayar
    if (orderData.payment_method === "TUNAI" && orderData.payment_status === "unpaid") {
      return { label: "Menunggu Pembayaran", color: "text-blue-500", icon: <Banknote size={40} className="text-blue-500 animate-pulse" /> };
    }

    // 3. Jika sudah bayar atau QRIS, jalankan alur normal
    switch (orderData.status) {
      case "pending": 
        return { label: "Menunggu Antrean", color: "text-zinc-400", icon: <Clock size={40} className="text-zinc-500" /> };
      case "processing": 
        return { label: "Sedang Disiapkan", color: "text-amber-500", icon: <Coffee size={40} className="text-amber-500 animate-pulse" /> };
      case "completed": 
        return { label: "Pesanan Selesai", color: "text-green-500", icon: <CheckCircle2 size={40} className="text-green-500" /> };
      default: 
        return { label: orderData.status, color: "text-zinc-400", icon: <Clock size={40} /> };
    }
  };

  const statusStyle = getStatusStyle(order);

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-6 font-[family-name:var(--font-geist-sans)]">
      <div className="max-w-md mx-auto space-y-8 pt-10 text-center">
        
        <div className="flex flex-col items-center gap-4">
          <div className={`p-6 bg-zinc-900 rounded-full border shadow-xl ${
            order.status === 'cancelled' ? 'border-red-900/50 shadow-red-900/20' : 
            (order.payment_method === 'TUNAI' && order.payment_status === 'unpaid' ? 'border-blue-900/50 shadow-blue-900/20' : 'border-zinc-800')
          }`}>
            {statusStyle.icon}
          </div>
          <div>
            <h1 className={`text-2xl font-bold ${statusStyle.color} tracking-tight`}>{statusStyle.label}</h1>
            <p className="text-zinc-500 text-[10px] mt-1 font-mono uppercase">ID TRANSAKSI: {order.id.split('-')[0]}</p>
          </div>
        </div>

        {/* Notifikasi Khusus Untuk Pembayaran Tunai */}
        {order.payment_method === 'TUNAI' && order.payment_status === 'unpaid' && order.status !== 'cancelled' && (
          <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl text-blue-400 text-sm animate-in fade-in zoom-in duration-500">
            Silakan menuju meja kasir dan sebutkan nama <strong>{order.customer_name}</strong> untuk melakukan pembayaran secara tunai agar pesanan dapat diproses.
          </div>
        )}

        {order.status === 'cancelled' && (
          <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl text-red-400 text-sm">
            Mohon maaf, pesanan Anda dibatalkan oleh kasir.
          </div>
        )}

        <div className="bg-zinc-900 rounded-3xl p-6 border border-zinc-800 text-left shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-amber-500/5 blur-2xl rounded-bl-full"></div>
          
          <h2 className="text-[10px] uppercase tracking-widest font-bold text-zinc-500 mb-4 border-b border-zinc-800 pb-2">Rincian Menu</h2>
          <div className="space-y-3">
            {order.items.map((item: any, index: number) => (
              <div key={index} className="flex justify-between text-sm">
                <span className="text-zinc-300 font-medium">{item.qty}x {item.nama}</span>
                <span className="font-bold text-zinc-400">Rp {(item.harga * item.qty).toLocaleString("id-ID")}</span>
              </div>
            ))}
          </div>
          
          <div className="mt-6 pt-4 border-t border-zinc-800 flex justify-between items-end">
            <div>
              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Meja</p>
              <p className="text-xl font-black text-zinc-100">{order.table_number}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Total Bayar</p>
              <p className={`text-2xl font-black ${order.status === 'cancelled' ? 'text-zinc-600 line-through' : 'text-amber-500'}`}>
                Rp {Number(order.total_price).toLocaleString("id-ID")}
              </p>
            </div>
          </div>
        </div>
        
      </div>
    </main>
  );
}