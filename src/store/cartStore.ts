import { create } from 'zustand';

interface CartItem {
  id: string;
  nama: string;
  harga: number;
  image: string; // Tambahkan image
  qty: number;
}

interface CartStore {
  items: CartItem[];
  addItem: (item: CartItem) => void; // Tambahkan definisi ini
  clearCart: () => void;
}

export const useCartStore = create<CartStore>((set) => ({
  items: [],
  addItem: (newItem) => set((state) => {
    const existingItem = state.items.find((i) => i.id === newItem.id);
    if (existingItem) {
      return {
        items: state.items.map((i) =>
          i.id === newItem.id ? { ...i, qty: i.qty + 1 } : i
        ),
      };
    }
    return { items: [...state.items, newItem] };
  }),
  clearCart: () => set({ items: [] }),
}));