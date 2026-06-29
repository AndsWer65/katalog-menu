"use client";
import React, { useState, useEffect, use } from "react";
import CategoryBar from "../components/CategoryBar";
import MenuCard from "../components/MenuCard";
import FloatingCart from "../components/FloatingCart";
import { supabase } from "@/lib/supabase"; 
import { Loader2 } from "lucide-react";

interface MenuItem {
  id: string;
  nama: string;
  harga: number;
  kategori: string;
  image_url: string; 
  stok?: number;
}

export default function MenuPage({ params }: { params: Promise<{ nomor_meja: string }> }) {
  const { nomor_meja } = use(params);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [isLoading, setIsLoading] = useState(true);

  const categories = ["Semua", "Kopi", "Non-Kopi", "Cemilan", "Makanan"];

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        setIsLoading(true);
        const { data, error } = await supabase
          .from('menu')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        setMenuItems(data || []);
      } catch (error) {
        console.error("Gagal mengambil menu:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMenu();
  }, []);

  return (
    <main className="min-h-screen pb-48 bg-zinc-950 text-zinc-100 font-[family-name:var(--font-geist-sans)]">
      <header className="sticky top-0 z-10 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-900 p-4">
        <h1 className="text-xl font-black text-amber-500 uppercase tracking-tighter italic">Sabah Kafe</h1>
        <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-[0.2em]">MEJA: {nomor_meja.replace("-", " ")}</p>
      </header>

      <div className="p-4">
        <CategoryBar categories={categories} activeCategory={activeCategory} onSelectCategory={setActiveCategory} />
      </div>

      <div className="px-4 py-2">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-zinc-700">
            <Loader2 className="animate-spin mb-2" size={32} />
            <p className="text-[10px] font-bold uppercase tracking-widest">Menyiapkan Menu...</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {menuItems
              .filter((item) => activeCategory === "Semua" || item.kategori === activeCategory)
              .map((item) => (
                <MenuCard 
                  key={item.id} 
                  id={item.id} 
                  nama={item.nama} 
                  harga={item.harga} 
                  image={item.image_url} // Mengirim data image_url ke komponen
                  stok={item.stok ?? 0}
                />
            ))}
          </div>
        )}
      </div>
      
      <FloatingCart />
    </main>
  );
}