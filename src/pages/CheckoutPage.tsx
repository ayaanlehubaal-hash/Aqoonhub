import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Loader2,
  Printer,
  ShieldAlert,
  ShoppingCart,
  Smartphone,
  Tag,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  CartItem,
  CouponCode,
  OrderRecord,
  PAYMENT_METHOD_LABELS,
  PageRoute,
  PaymentMethod,
  UserProfile,
  calculateCouponDiscount,
  validateSomaliPhone,
} from '../types';
import { EmptyState } from '../components/LoadingStates';

interface CheckoutPageProps {
  cart: CartItem[];
  coupons: CouponCode[];
  user: UserProfile | null;
  onRemoveFromCart: (id: string) => void;
  onClearCart: () => void;
  onCompleteOrder: (payload: {
    items: CartItem[];
    subtotal: number;
    discountAmount: number;
    couponCode?: string;
    total: number;
    paymentMethod: PaymentMethod;
    phoneNumber?: string;
    simulateFailure: boolean;
  }) => Promise<OrderRecord>;
  onNavigate: (page: PageRoute) => void;
  onNotify: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  cart,
  coupons,
  user,
  onRemoveFromCart,
  onClearCart,
  onCompleteOrder,
  onNavigate,
  onNotify,
}) => {
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<CouponCode | null>(null);
  const [couponError, setCouponError] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('evc_plus');
  const [phone, setPhone] = useState(user?.phone || '+252 61 ');
  const [cardLast4, setCardLast4] = useState('4242');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [formError, setFormError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [receipt, setReceipt] = useState<OrderRecord | null>(null);

  const subtotal = useMemo(
    () => Math.round(cart.reduce((sum, item) => sum + item.price, 0) * 100) / 100,
    [cart]
  );

  const discountAmount = useMemo(
    () => calculateCouponDiscount(subtotal, appliedCoupon),
    [subtotal, appliedCoupon]
  );

  const total = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100);

  const handleApplyCoupon = () => {
    setCouponError('');
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError('Fadlan geli koodhka kuuboonka.');
      return;
    }
    const found = coupons.find((c) => c.code.toUpperCase() === code && c.active);
    if (!found) {
      setCouponError('Kuuboonkan ma jiro ama ma shaqaynayo. Tusaale: AQOON20 ama RAMADAN10.');
      setAppliedCoupon(null);
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    if (found.expiryDate && found.expiryDate < today) {
      setCouponError('Kuuboonkani wuu dhacay.');
      setAppliedCoupon(null);
      return;
    }
    if (found.usageLimit > 0 && found.usedCount >= found.usageLimit) {
      setCouponError('Kuuboonkani wuxuu gaaray xadka isticmaalka.');
      setAppliedCoupon(null);
      return;
    }
    setAppliedCoupon(found);
    onNotify(`Kuuboonka ${found.code} si guul leh ayaa loo codsaday!`, 'success');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!user) {
      onNotify('Fadlan marka hore gal koontadaada si aad u dhammaystirto tijaabada dalabka.', 'info');
      onNavigate('auth');
      return;
    }
    if (cart.length === 0) return;

    if (method !== 'card_demo' && !validateSomaliPhone(phone)) {
      setFormError(
        'Fadlan geli lambar Soomaaliyeed oo sax ah (tusaale: +252 61 555 0190 ama 0634440112).'
      );
      return;
    }

    setProcessing(true);
    try {
      await new Promise((res) => setTimeout(res, 1100));
      const order = await onCompleteOrder({
        items: cart,
        subtotal,
        discountAmount,
        couponCode: appliedCoupon?.code,
        total,
        paymentMethod: method,
        phoneNumber: method === 'card_demo' ? `•••• ${cardLast4.slice(-4) || '4242'}` : phone.trim(),
        simulateFailure,
      });
      setReceipt(order);
      if (order.status === 'completed_demo') {
        setAppliedCoupon(null);
        setCouponInput('');
      }
    } finally {
      setProcessing(false);
    }
  };

  if (receipt) {
    const ok = receipt.status === 'completed_demo';
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-6">
        <div
          id="printable-receipt"
          className="bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] rounded-3xl p-7 sm:p-10 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EBF2EB] dark:border-[#24382F] pb-6">
            <div className="flex items-start gap-3.5">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                  ok
                    ? 'bg-[#E7F2E8] dark:bg-[#1C3027] text-[#006A47] dark:text-[#6EE0B0]'
                    : 'bg-[#FEF2F2] dark:bg-[#3A1C1C] text-[#B91C1C]'
                }`}
              >
                {ok ? <CheckCircle2 className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
              </div>
              <div>
                <h1 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                  {ok ? 'Rasiidka Tijaabada — Guul!' : 'Tijaabada Lacag Bixinta Way Fashilantay'}
                </h1>
                <p className="text-xs font-mono text-[#6B7A70] dark:text-[#89A295] mt-1">
                  {receipt.receiptCode} · Tani waa tijaabo — lacag dhab ah lama qaadayo
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#DCE6DC] dark:border-[#24382F] text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF] hover:bg-[#F5FBF4] dark:hover:bg-[#1C3027]"
            >
              <Printer className="w-4 h-4" />
              Daabac
            </button>
          </div>

          {!ok && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-[#FEF2F2] dark:bg-[#321919] border border-[#FECACA] dark:border-[#632929] text-sm text-[#991B1B] dark:text-[#FCA5A5]"
            >
              {receipt.failureReason ||
                'Lacag-bixinta tijaabada ah waa la hakiyay (simulation). Wax lacag ah lagama jarin, waxaadna dib ugu laaban kartaa gaadhiga si aad mar kale u tijaabiso.'}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-[#6B7A70] dark:text-[#89A295]">Ardayga</p>
              <p className="font-semibold text-[#171D19] dark:text-[#ECF4EF]">{receipt.userName}</p>
              <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC]">{receipt.userEmail}</p>
            </div>
            <div>
              <p className="text-xs text-[#6B7A70] dark:text-[#89A295]">Habka Tijaabada</p>
              <p className="font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                {PAYMENT_METHOD_LABELS[receipt.paymentMethod].label} (
                {PAYMENT_METHOD_LABELS[receipt.paymentMethod].provider})
              </p>
              {receipt.phoneNumber && (
                <p className="text-xs font-mono text-[#4E5D53] dark:text-[#A3B8AC]">
                  {receipt.phoneNumber}
                </p>
              )}
            </div>
          </div>

          <div className="divide-y divide-[#EBF2EB] dark:divide-[#24382F] border-y border-[#EBF2EB] dark:border-[#24382F]">
            {receipt.items.map((item) => (
              <div key={item.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                <div>
                  <p className="font-medium text-[#171D19] dark:text-[#ECF4EF]">{item.title}</p>
                  <p className="text-xs text-[#6B7A70] dark:text-[#89A295]">
                    {item.kind === 'bundle' ? `Xirmo (${item.courseIds.length} koorso)` : 'Koorso'}
                  </p>
                </div>
                <span className="font-mono font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                  ${item.price.toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-[#4E5D53] dark:text-[#A3B8AC]">
              <span>Wadarta Hore</span>
              <span className="font-mono">${receipt.subtotal.toFixed(2)}</span>
            </div>
            {receipt.discountAmount > 0 && (
              <div className="flex justify-between text-[#006A47] dark:text-[#6EE0B0]">
                <span>Dhimis ({receipt.couponCode})</span>
                <span className="font-mono">-${receipt.discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-[#171D19] dark:text-[#ECF4EF] pt-2 border-t border-[#EBF2EB] dark:border-[#24382F]">
              <span>Wadarta Guud (Demo)</span>
              <span className="font-mono">${receipt.total.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2 no-print">
            {ok ? (
              <button
                type="button"
                onClick={() => onNavigate('student-dashboard')}
                className="px-6 py-3 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] text-white text-sm font-semibold transition-colors"
              >
                Bilow Koorsooyinkaaga (Bogga Ardayga)
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="px-6 py-3 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] text-white text-sm font-semibold transition-colors"
              >
                Mar kale Isku Day
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="px-5 py-3 rounded-xl border border-[#DCE6DC] dark:border-[#24382F] text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF] hover:bg-[#F5FBF4] dark:hover:bg-[#1C3027]"
            >
              Sii Sahami Koorsooyinka
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-8">
      <div className="space-y-3 max-w-3xl">
        <p className="text-sm font-semibold text-[#006A47] dark:text-[#6EE0B0]">
          Lacag Bixinta (Tijaabo)
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
          Gaadhiga & Dhammaystirka Dalabka
        </h1>
        <div
          role="note"
          className="inline-flex items-start sm:items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#FEF7E6] dark:bg-[#2E2514] border border-[#F3D79B] dark:border-[#5C451A] text-sm text-[#7A530A] dark:text-[#F6D38A]"
        >
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          <span className="font-medium">
            Tani waa tijaabo — lacag dhab ah lama qaadayo. Dhammaan hababka mobile money iyo kaarka waa placeholder/demo kaliya.
          </span>
        </div>
      </div>

      {/* 3-Step Visual Progress Indicator */}
      <ol
        aria-label="Tallaabooyinka lacag bixinta"
        className="grid grid-cols-3 gap-2 sm:gap-4 max-w-2xl"
      >
        {[
          { num: 1, label: 'Gaadhiga', done: cart.length > 0, active: false },
          { num: 2, label: 'Qaabka Lacagta', done: false, active: cart.length > 0 },
          { num: 3, label: 'Xaqiijinta', done: false, active: false },
        ].map((step) => (
          <li
            key={step.num}
            className="flex items-center gap-2 sm:gap-2.5 text-xs sm:text-sm font-medium"
          >
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-bold shrink-0 transition-colors ${
                step.active
                  ? 'bg-[#006A47] text-white shadow-[0_6px_14px_-4px_rgba(0,106,71,0.5)]'
                  : step.done
                  ? 'bg-[#E7F2E8] dark:bg-[#1C3328] text-[#006A47] dark:text-[#6EE0B0]'
                  : 'bg-white dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] text-[#6B7A70] dark:text-[#89A295]'
              }`}
            >
              {step.num}
            </span>
            <span
              className={`truncate ${
                step.active || step.done
                  ? 'text-[#171D19] dark:text-[#ECF4EF] font-semibold'
                  : 'text-[#6B7A70] dark:text-[#89A295]'
              }`}
            >
              {step.label}
            </span>
          </li>
        ))}
      </ol>

      {cart.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart className="w-6 h-6" />}
          title="Gaadhigaagu wuu maran yahay"
          description="Ku dar koorsooyin ama xirmooyin qiimo-dhimis leh si aad u tijaabiso habka lacag bixinta ee demo-ga ah."
          actionLabel="Sahami Koorsooyinka"
          onAction={() => onNavigate('courses')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Payment Placeholder Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 bg-white dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] rounded-3xl p-6 sm:p-8 space-y-6 shadow-[0_18px_40px_-28px_rgba(0,106,71,0.2)]"
          >
            <h2 className="font-editorial text-2xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
              1. Dooro Habka Lacag Bixinta (Demo)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Habka lacag bixinta">
              {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((key) => {
                const info = PAYMENT_METHOD_LABELS[key];
                const selected = method === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => {
                      setMethod(key);
                      setFormError('');
                    }}
                    className={`p-4 rounded-2xl border text-start transition-all flex items-start gap-3 ${
                      selected
                        ? 'border-[#006A47] dark:border-[#6EE0B0] bg-[#E7F2E8]/70 dark:bg-[#1A352A]'
                        : 'border-[#DCE6DC] dark:border-[#24382F] hover:bg-[#F5FBF4] dark:hover:bg-[#192B23]'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-xl bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] flex items-center justify-center shrink-0 text-[#006A47] dark:text-[#6EE0B0]">
                      {key === 'card_demo' ? (
                        <CreditCard className="w-4 h-4" />
                      ) : (
                        <Smartphone className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                        {info.label}
                      </p>
                      <p className="text-xs text-[#4E5D53] dark:text-[#A3B8AC]">{info.provider}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {method !== 'card_demo' ? (
              <div className="space-y-1.5">
                <label
                  htmlFor="checkout-phone"
                  className="text-sm font-medium text-[#171D19] dark:text-[#ECF4EF]"
                >
                  Lambarka Telefoonka ({PAYMENT_METHOD_LABELS[method].label}) *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+252 61 555 0190"
                  aria-describedby="checkout-phone-hint"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm font-mono text-[#171D19] dark:text-[#ECF4EF]"
                />
                <p id="checkout-phone-hint" className="text-xs text-[#6B7A70] dark:text-[#89A295]">
                  {PAYMENT_METHOD_LABELS[method].hint}
                </p>
              </div>
            ) : (
              <div className="space-y-3 p-4 rounded-2xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F]">
                <p className="text-xs font-semibold text-[#006A47] dark:text-[#6EE0B0]">
                  Kaarka Demo — Ha gelin xog kaar oo dhab ah!
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="card-last4" className="text-xs font-medium text-[#4E5D53] dark:text-[#A3B8AC]">
                      4-ta lambar ee u dambaysa (demo)
                    </label>
                    <input
                      id="card-last4"
                      type="text"
                      maxLength={4}
                      value={cardLast4}
                      onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, ''))}
                      className="w-full px-3.5 py-2 rounded-lg bg-white dark:bg-[#14221C] border border-[#DCE6DC] dark:border-[#24382F] text-sm font-mono text-[#171D19] dark:text-[#ECF4EF]"
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-medium text-[#4E5D53] dark:text-[#A3B8AC] block">
                      Xaaladda Kaarka
                    </span>
                    <div className="px-3.5 py-2 rounded-lg bg-[#E7F2E8] dark:bg-[#1C3027] text-xs font-semibold text-[#006A47] dark:text-[#6EE0B0]">
                      Test Mode Kaliya
                    </div>
                  </div>
                </div>
              </div>
            )}

            <label className="flex items-center gap-2.5 text-xs text-[#4E5D53] dark:text-[#A3B8AC] cursor-pointer">
              <input
                type="checkbox"
                checked={simulateFailure}
                onChange={(e) => setSimulateFailure(e.target.checked)}
                className="rounded border-[#DCE6DC] text-[#006A47]"
              />
              <span>Tijaabi xaalad fashil ah (simulate failure state)</span>
            </label>

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 p-3 rounded-xl bg-[#FEF2F2] dark:bg-[#321919] border border-[#FECACA] dark:border-[#632929] text-xs text-[#B91C1C] dark:text-[#FCA5A5]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {!user && (
              <p className="text-xs text-[#7A530A] dark:text-[#F6D38A] bg-[#FEF7E6] dark:bg-[#2E2514] border border-[#F3D79B] dark:border-[#5C451A] px-3.5 py-2.5 rounded-xl">
                Si koorsooyinka loogu daro Bogga Ardaygaaga, fadlan gal koontada marka aad riixdo badhanka hoose.
              </p>
            )}

            <button
              type="submit"
              disabled={processing}
              className="w-full py-3.5 rounded-xl bg-[#006A47] hover:bg-[#0B8F62] disabled:opacity-60 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
            >
              {processing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Waa la hubinayaa tijaabada...
                </>
              ) : (
                `Dhammaystir Tijaabada ($${total.toFixed(2)})`
              )}
            </button>
          </form>

          {/* Right: Order Summary & Coupon */}
          <aside className="lg:col-span-5 bg-white dark:bg-[#112019] border border-[#DCE6DC] dark:border-[#22362C] rounded-3xl p-6 sm:p-7 space-y-5 lg:sticky lg:top-24 shadow-[0_18px_40px_-28px_rgba(0,106,71,0.2)]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-editorial text-xl font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                2. Soo-koobidda Dalabka ({cart.length})
              </h2>
              <button
                type="button"
                onClick={onClearCart}
                className="text-xs font-medium text-[#B91C1C] hover:underline"
              >
                Nadiifi
              </button>
            </div>

            <div className="divide-y divide-[#EBF2EB] dark:divide-[#24382F]">
              {cart.map((item) => (
                <div key={item.id} className="py-3.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF] leading-snug">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#6B7A70] dark:text-[#89A295] mt-0.5">
                      {item.kind === 'bundle'
                        ? `Xirmo (${item.courseIds.length} koorso)`
                        : 'Koorso keliya'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="font-mono text-sm font-semibold text-[#171D19] dark:text-[#ECF4EF]">
                      ${item.price.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveFromCart(item.id)}
                      aria-label={`Ka saar ${item.title}`}
                      className="p-1.5 rounded-lg text-[#6B7A70] hover:text-[#B91C1C] hover:bg-[#FEF2F2] dark:hover:bg-[#321919]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Coupon Code */}
            <div className="pt-3 border-t border-[#EBF2EB] dark:border-[#24382F] space-y-2">
              <label
                htmlFor="coupon-input"
                className="text-xs font-semibold text-[#171D19] dark:text-[#ECF4EF] flex items-center gap-1.5"
              >
                <Tag className="w-3.5 h-3.5 text-[#006A47] dark:text-[#6EE0B0]" />
                Koodhka Kuuboonka
              </label>
              <div className="flex gap-2">
                <input
                  id="coupon-input"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="AQOON20 ama RAMADAN10"
                  className="flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-[#F5FBF4] dark:bg-[#0D1712] border border-[#DCE6DC] dark:border-[#24382F] text-sm font-mono uppercase text-[#171D19] dark:text-[#ECF4EF]"
                />
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 rounded-xl bg-[#171D19] dark:bg-[#0B8F62] text-white text-xs font-semibold hover:opacity-90 shrink-0"
                >
                  Codso
                </button>
              </div>
              {couponError && <p className="text-xs text-[#B91C1C]">{couponError}</p>}
              {appliedCoupon && (
                <p className="text-xs text-[#006A47] dark:text-[#6EE0B0] font-medium">
                  Kuuboonka {appliedCoupon.code} waa lagu daray (
                  {appliedCoupon.type === 'percent'
                    ? `${appliedCoupon.value}%`
                    : `$${appliedCoupon.value}`}{' '}
                  dhimis).
                </p>
              )}
              <p className="text-[11px] text-[#6B7A70] dark:text-[#89A295]">
                Koodhadhka tijaabada: <span className="font-mono">AQOON20</span>,{' '}
                <span className="font-mono">RAMADAN10</span>,{' '}
                <span className="font-mono">ARDAY15</span>
              </p>
            </div>

            {/* Totals */}
            <div className="pt-4 border-t border-[#EBF2EB] dark:border-[#24382F] space-y-2 text-sm">
              <div className="flex justify-between text-[#4E5D53] dark:text-[#A3B8AC]">
                <span>Wadarta Hore</span>
                <span className="font-mono">${subtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#006A47] dark:text-[#6EE0B0] font-medium">
                  <span>Dhimis</span>
                  <span className="font-mono">-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-lg font-bold text-[#171D19] dark:text-[#ECF4EF] pt-2 border-t border-[#EBF2EB] dark:border-[#24382F]">
                <span>Wadarta Guud</span>
                <span className="font-mono">${total.toFixed(2)}</span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
