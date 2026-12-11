import React, { useState } from 'react';
import { X, Plus, Minus, Trash2, CheckCircle2, QrCode, Phone, Utensils } from 'lucide-react';
import { MenuItem } from '../data/menuData';

export interface CartEntry {
  item: MenuItem;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: Record<string, CartEntry>;
  tableNumber: string;
  setTableNumber: (val: string) => void;
  phoneNumber: string;
  setPhoneNumber: (val: string) => void;
  onAdd: (item: MenuItem) => void;
  onRemove: (itemId: string) => void;
  onClear: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onClose,
  cart,
  tableNumber,
  setTableNumber,
  phoneNumber,
  setPhoneNumber,
  onAdd,
  onRemove,
  onClear,
}) => {
  const [notes, setNotes] = useState('');
  const [orderType, setOrderType] = useState<'dine-in' | 'parcel'>('dine-in');
  const [submittedTicket, setSubmittedTicket] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  if (!open) return null;

  const entries = Object.values(cart);
  const subtotal = entries.reduce((sum, e) => sum + e.item.price * e.quantity, 0);
  const gst = Math.round(subtotal * 0.05);
  const total = subtotal + gst;

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (orderType === 'dine-in' && !tableNumber.trim()) {
      setErrorMsg('Please enter or select your Table Number.');
      return;
    }
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number for order updates.');
      return;
    }
    const ticket = `YMB-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedTicket(ticket);
    onClear();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#002C1F]/70 backdrop-blur-sm flex justify-end"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#F4F4F4] text-[#002C1F] h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 bg-[#002C1F] text-white flex items-center justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-widest text-[#D5EDC4] font-bold">
              QR Table Ordering
            </span>
            <h3 className="text-2xl font-bold m-0">Your Order</h3>
          </div>
          <button
            onClick={() => {
              setSubmittedTicket(null);
              onClose();
            }}
            aria-label="Close Cart"
            className="w-10 h-10 rounded-full bg-white/15 hover:bg-[#64AD5A] text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {submittedTicket ? (
            <div className="bg-white rounded-[24px] p-7 text-center shadow-sm space-y-4 my-6">
              <div className="w-16 h-16 rounded-full bg-[#D5EDC4] text-[#002C1F] flex items-center justify-center mx-auto">
                <CheckCircle2 size={36} className="text-[#64AD5A]" />
              </div>
              <span className="inline-block px-3 py-1 rounded-full bg-[#EFE597] text-xs font-extrabold uppercase tracking-wider">
                Order Sent to Kitchen
              </span>
              <h4 className="text-3xl font-extrabold m-0">Ticket #{submittedTicket}</h4>
              <p className="text-sm text-[#002C1F]/75 leading-relaxed">
                {orderType === 'dine-in'
                  ? `Serving fresh to Table #${tableNumber}.`
                  : 'Preparing for Parcel Pickup.'}{' '}
                SMS/WhatsApp updates will be sent to <strong>{phoneNumber}</strong>.
              </p>
              <div className="p-4 rounded-2xl bg-[#F0FFE5] border border-[#CEE0B9] text-xs font-semibold text-[#002C1F]">
                Estimated Firewood Dum Prep Time: 15 – 20 mins
              </div>
              <button
                onClick={() => {
                  setSubmittedTicket(null);
                  onClose();
                }}
                className="w-full bb-pill-btn bb-pill-dark justify-center mt-2"
              >
                Back to 3D Menu
              </button>
            </div>
          ) : entries.length === 0 ? (
            <div className="bg-white rounded-[24px] p-8 text-center space-y-3 my-8">
              <Utensils size={36} className="mx-auto text-[#64AD5A]" />
              <h4 className="text-xl font-bold m-0">Your table tray is empty</h4>
              <p className="text-sm text-[#002C1F]/70">
                Explore our 3D dishes and tap <strong>+ Add</strong> to start your order.
              </p>
              <button onClick={onClose} className="bb-pill-btn bb-pill-dark justify-center mt-2">
                Browse 3D Menu
              </button>
            </div>
          ) : (
            <>
              {/* Dine-in vs Parcel Toggle */}
              <div className="grid grid-cols-2 gap-2 p-1.5 bg-white rounded-full border border-[#002C1F]/10">
                <button
                  type="button"
                  onClick={() => setOrderType('dine-in')}
                  className={`py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                    orderType === 'dine-in'
                      ? 'bg-[#002C1F] text-white'
                      : 'text-[#002C1F]/70 hover:text-[#002C1F]'
                  }`}
                >
                  Dine-In (Table QR)
                </button>
                <button
                  type="button"
                  onClick={() => setOrderType('parcel')}
                  className={`py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                    orderType === 'parcel'
                      ? 'bg-[#002C1F] text-white'
                      : 'text-[#002C1F]/70 hover:text-[#002C1F]'
                  }`}
                >
                  Takeaway / Parcel
                </button>
              </div>

              {/* Cart Items */}
              <div className="bg-white rounded-[22px] p-4 space-y-3 shadow-sm">
                <div className="flex items-center justify-between pb-2 border-b border-[#002C1F]/10">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[#002C1F]/60">
                    Selected Dishes ({entries.reduce((a, b) => a + b.quantity, 0)})
                  </span>
                  <button
                    type="button"
                    onClick={onClear}
                    className="inline-flex items-center gap-1 text-xs font-bold text-red-700 hover:underline cursor-pointer bg-transparent border-0"
                  >
                    <Trash2 size={13} /> Clear
                  </button>
                </div>

                {entries.map(({ item, quantity }) => (
                  <div key={item.id} className="flex items-center justify-between gap-3 py-1.5">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 rounded-xl object-cover shrink-0 border border-[#CEE0B9]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm truncate">{item.name}</div>
                      <div className="text-xs font-semibold text-[#64AD5A]">
                        ₹{item.price} × {quantity} = ₹{item.price * quantity}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 bg-[#D5EDC4] rounded-full px-2 py-1">
                      <button
                        type="button"
                        onClick={() => onRemove(item.id)}
                        className="w-6 h-6 rounded-full bg-[#002C1F] text-white flex items-center justify-center cursor-pointer"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="text-xs font-extrabold min-w-[16px] text-center">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onAdd(item)}
                        className="w-6 h-6 rounded-full bg-[#002C1F] text-white flex items-center justify-center cursor-pointer"
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Table & Phone Form */}
              <form id="table-order-form" onSubmit={handlePlaceOrder} className="space-y-3">
                <div className="bg-white rounded-[22px] p-4 space-y-3 shadow-sm">
                  {orderType === 'dine-in' && (
                    <div>
                      <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#002C1F]/70 mb-1.5">
                        <QrCode size={13} className="text-[#64AD5A]" /> Table Number *
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 07"
                        value={tableNumber}
                        onChange={(e) => setTableNumber(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-[#F0FFE5] border border-[#CEE0B9] text-[#002C1F] font-bold text-sm focus:outline-none focus:border-[#64AD5A]"
                      />
                    </div>
                  )}

                  <div>
                    <label className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#002C1F]/70 mb-1.5">
                      <Phone size={13} className="text-[#64AD5A]" /> Mobile Number *
                    </label>
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#F0FFE5] border border-[#CEE0B9] text-[#002C1F] font-bold text-sm focus:outline-none focus:border-[#64AD5A]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-extrabold uppercase tracking-wider text-[#002C1F]/70 mb-1.5 block">
                      Chef Instructions (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Less spicy, extra brinjal curry"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#F4F4F4] border border-[#002C1F]/10 text-[#002C1F] text-sm focus:outline-none focus:border-[#64AD5A]"
                    />
                  </div>
                </div>

                {/* Bill Breakdown */}
                <div className="bg-[#D5EDC4]/60 rounded-[22px] p-4 space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#002C1F]/75">Item Subtotal</span>
                    <span className="font-bold">₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#002C1F]/75">Taxes (5% GST)</span>
                    <span className="font-bold">₹{gst}</span>
                  </div>
                  <div className="flex justify-between text-lg font-extrabold pt-2 border-t border-[#002C1F]/15">
                    <span>Total Payable</span>
                    <span>₹{total}</span>
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-xs font-bold text-red-700 bg-red-50 px-3 py-2 rounded-xl m-0">
                    {errorMsg}
                  </p>
                )}
              </form>
            </>
          )}
        </div>

        {/* Sticky Footer CTA */}
        {!submittedTicket && entries.length > 0 && (
          <div className="p-4 bg-white border-t border-[#002C1F]/10">
            <button
              type="submit"
              form="table-order-form"
              className="w-full bb-pill-btn bb-pill-dark justify-center text-base"
            >
              Confirm Order · ₹{total}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
