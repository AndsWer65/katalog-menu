"use client";
import React, { useState, useEffect } from "react";
import { ShoppingBag } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import CheckoutModal from "./CheckoutModal";

export default function FloatingCart() {
  const [isMounted, setIsMounted] = useState(false);
  const [meja, setMeja] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const items = useCartStore((state) => state.items);

  useEffect(() => {
    setIsMounted(true);
    // Mengambil nomor meja dari URL (misal: .../meja-7)
    const pathParts = window.location.pathname.split('/');
    const mejaDariUrl = pathParts.pop() || "Meja-Tidak-Dikenal";
    setMeja(mejaDariUrl);
  }, []);

  if (!isMounted) return null;

  const totalItems = items.reduce((total, item) => total + item.qty, 0);
  const totalPrice = items.reduce((total, item) => total + (item.harga * item.qty), 0);

  if (totalItems === 0) return null;

  return (
    <>
      <div className="fixed bottom-6 left-4 right-4 z-50">
        <button 
          onClick={() => setIsModalOpen(true)} 
          className="w-full bg-amber-500 text-zinc-950 p-4 rounded-2xl flex items-center justify-between"
        >
          <div className="flex items-center gap-3 font-bold">
            <div className="bg-zinc-950 text-amber-500 w-8 h-8 rounded-full flex items-center justify-center">{totalItems}</div>
            <span>Lihat Pesanan</span>
          </div>
          <span className="font-bold">Rp {totalPrice.toLocaleString("id-ID")}</span>
        </button>
      </div>

      <CheckoutModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        nomorMeja={meja} 
      />
    </>
  );
}