"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { formatPrice } from "@/lib/format";

export interface CartItem {
  productId: string;
  slug: string;
  title: string;
  variantId: string;
  variantTitle: string;
  sku: string;
  unitPrice: number;
  imageUrl: string;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  subtotal: number;
  isOpen: boolean;
  currency: string;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "calibre_cart_v1";

export function CartProvider({
  children,
  currency = "PKR",
}: {
  children: React.ReactNode;
  currency?: string;
}) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      // Ignore invalid localStorage state
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota issues
    }
  }, [items, hydrated]);

  const addItem = (item: Omit<CartItem, "quantity">, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.variantId === item.variantId);
      if (existing) {
        return prev.map((i) =>
          i.variantId === item.variantId
            ? { ...i, quantity: Math.min(20, i.quantity + quantity) }
            : i
        );
      }
      return [...prev, { ...item, quantity: Math.max(1, Math.min(20, quantity)) }];
    });
    setIsOpen(true);
  };

  const updateQuantity = (variantId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.variantId !== variantId));
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.variantId === variantId ? { ...i, quantity: Math.min(20, quantity) } : i
      )
    );
  };

  const removeItem = (variantId: string) => {
    setItems((prev) => prev.filter((i) => i.variantId !== variantId));
  };

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        subtotal,
        isOpen,
        currency,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart: () => setItems([]),
      }}
    >
      {children}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#0F0F0F]/45 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="flex h-full w-full max-w-md flex-col bg-[#FFFFFF] pt-[env(safe-area-inset-top)] shadow-[0_4px_20px_rgba(0,0,0,0.18)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5E5E5] px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#0F0F0F]" strokeWidth={1.5} />
                <h2 className="text-[16px] font-medium text-[#0F0F0F]">
                  Your cart ({totalCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close cart"
                className="rounded-full p-2 text-[#0F0F0F]/65 transition-colors hover:bg-[#F7F7F7] hover:text-[#0F0F0F]"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-3 rounded-full bg-[#F7F7F7] p-4">
                    <ShoppingBag className="h-6 w-6 text-[#0F0F0F]/50" strokeWidth={1.5} />
                  </div>
                  <p className="text-[15px] font-medium text-[#0F0F0F]">Your cart is empty</p>
                  <p className="mt-1 text-[13.5px] text-[#0F0F0F]/60">
                    Add a body composition scale or smart food scale to begin.
                  </p>
                </div>
              ) : (
                <ul className="space-y-4">
                  {items.map((item) => (
                    <li
                      key={item.variantId}
                      className="flex gap-4 rounded-[8px] border border-[#E5E5E5] bg-[#FFFFFF] p-3.5"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-20 w-20 shrink-0 rounded-[6px] bg-[#F7F7F7] object-contain p-1.5"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[14px] font-medium text-[#0F0F0F]">{item.title}</p>
                            <p className="text-[12px] text-[#0F0F0F]/55">{item.variantTitle}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(item.variantId)}
                            aria-label={`Remove ${item.title}`}
                            className="rounded p-1 text-[#0F0F0F]/45 transition-colors hover:text-[#D93421]"
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                          </button>
                        </div>
                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-[10px] border border-[#C9C9C9] bg-[#FFFFFF]">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="p-1.5 text-[#0F0F0F]/70 hover:text-[#0F0F0F]"
                            >
                              <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </button>
                            <span className="min-w-7 text-center text-xs font-medium tabular-nums text-[#0F0F0F]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="p-1.5 text-[#0F0F0F]/70 hover:text-[#0F0F0F]"
                            >
                              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </button>
                          </div>
                          <p className="text-[14px] font-medium tabular-nums text-[#0F0F0F]">
                            {formatPrice(item.unitPrice * item.quantity, currency)}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-[#E5E5E5] bg-[#F7F7F7] px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5">
                <div className="flex items-center justify-between text-[14px]">
                  <span className="text-[#0F0F0F]/70">Estimated subtotal</span>
                  <span className="text-[16px] font-medium tabular-nums text-[#0F0F0F]">
                    {formatPrice(subtotal, currency)}
                  </span>
                </div>
                <p className="mt-1 text-[12px] text-[#0F0F0F]/55">
                  Shipping and discount codes are verified on the server at checkout.
                </p>
                <a
                  href="/checkout"
                  onClick={() => setIsOpen(false)}
                  className="mt-4 block w-full rounded-[16px] bg-[#6784FE] px-5 py-3.5 text-center text-[15px] font-medium text-[#FFFFFF] transition-colors hover:bg-[#5570E0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6784FE]"
                >
                  Continue to checkout
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
