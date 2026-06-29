"use client";
import React from "react";
import { Plus } from "lucide-react";
import { useCartStore } from "@/store/cartStore";

interface MenuCardProps {
  id: string;
  nama: string;
  harga: number;
  image: string;
  stok: number; 
}

export default function MenuCard({ id, nama, harga, image, stok }: MenuCardProps) {
  // Get the cart store; some store typings may not expose addItem directly
  const cartStore = useCartStore();
  const { items } = cartStore;
  // Safely access addItem if it exists on the store (avoid TS error when it's not typed)
  const addItem = (cartStore as any).addItem as ((item: { id: string; nama: string; harga: number; image: string; qty: number }) => void) | undefined;
  
  // Mengecek apakah item sudah ada di keranjang untuk membatasi pemesanan melebihi stok
  const cartItem = items.find((item) => item.id === id);
  const currentQtyInCart = cartItem ? cartItem.qty : 0;
  
  const isHabis = stok === 0;
  const isBatasStok = currentQtyInCart >= stok;

  const handleAdd = () => {
    if (!isHabis && !isBatasStok && addItem) {
      addItem({ id, nama, harga, image, qty: 1 });
    }
  };

  return (
    <div className="bg-zinc-900 rounded-3xl p-3 border border-zinc-800 shadow-xl relative overflow-hidden flex flex-col justify-between h-full">
      
      {/* Label Habis */}
      {isHabis && (
        <div className="absolute top-3 left-3 bg-red-500/90 backdrop-blur-sm text-white text-[9px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full z-10">
          Habis
        </div>
      )}

      {/* Gambar Menu */}
      <div className={`w-full h-32 rounded-2xl bg-zinc-950 mb-3 overflow-hidden ${isHabis ? 'opacity-50 grayscale' : ''}`}>
        {image ? (
          <img src={image} alt={nama} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-zinc-800">No Image</div>
        )}
      </div>

      <div>
        <h3 className={`font-bold text-sm leading-tight ${isHabis ? 'text-zinc-600' : 'text-zinc-100'}`}>
          {nama}
        </h3>
        <p className="text-[10px] text-zinc-500 font-medium mt-1">Sisa Stok: {stok}</p>
      </div>

      <div className="flex justify-between items-center mt-4">
        <p className={`font-black text-sm ${isHabis ? 'text-zinc-700' : 'text-amber-500'}`}>
          Rp {harga.toLocaleString("id-ID")}
        </p>
        
        <button
          type="button"
          onClick={handleAdd}
          disabled={isHabis || isBatasStok}
          aria-label="Tambah ke keranjang"
          className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
            isHabis || isBatasStok
              ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed' 
              : 'bg-amber-500 text-zinc-950 hover:scale-105 active:scale-95 shadow-lg shadow-amber-500/20'
          }`}
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}