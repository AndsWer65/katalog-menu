"use client";
import React from "react";

interface CategoryBarProps {
  categories: string[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
}

export default function CategoryBar({ categories, activeCategory, onSelectCategory }: CategoryBarProps) {
  return (
    // Menggunakan flex-col agar tersusun vertikal dari atas ke bawah
    <div className="flex flex-col gap-2">
      {categories.map((category) => (
        <button
          key={category}
          onClick={() => onSelectCategory(category)}
          className={`px-4 py-3 rounded-xl text-left text-sm font-medium transition-all ${
            activeCategory === category
              ? "bg-amber-500 text-zinc-950 shadow-lg shadow-amber-500/20 border-transparent"
              : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-zinc-200"
          }`}
        >
          {category}
        </button>
      ))}
    </div>
  );
}