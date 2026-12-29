import { useState, useRef } from 'react';
import {
  ShoppingCart,
  History,
  Star,
  CheckCircle2,
  Copy,
  Info,
  ArrowRight,
} from 'lucide-react';
import PageHeader from '../components/common/PageHeader';
import SectionCard from '../components/common/SectionCard';
import StatusBadge from '../components/common/StatusBadge';
import Modal from '../components/common/Modal';
import { ProductEmblem } from '../components/common/Icons';
import { useApp } from '../context/AppContext';
import { DIGITAL_PRODUCTS, ASSETS } from '../data/mockData';

export default function DigitalProduct() {
  const { user, purchases, purchaseProduct, copyText } = useApp();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const gridRef = useRef(null);

  const scrollToProducts = () => {
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const confirmPurchase = () => {
    if (!selectedProduct) return;
    purchaseProduct(selectedProduct);
    setSelectedProduct(null);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        titleWhite="Digital"
        titleAccent="Product"
        subtitle="Unlock premium digital products and grow your earning potential."
      />

      {/* Premium Banner */}
      <div className="club-card-purple p-5 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-5 overflow-hidden relative">
        <div className="flex flex-col sm:flex-row items-center gap-5 min-w-0">
          <img
            src={ASSETS.giftBox}
            alt="CLUB36 Premium Digital Products"
            className="w-28 h-28 sm:w-32 sm:h-32 object-contain rounded-xl club-blend-image shrink-0"
            referrerPolicy="no-referrer"
          />
          <div className="text-center sm:text-left">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-amber-300 leading-tight">
              Premium Digital Products
            </h2>
            <p className="text-sm text-[#E2EEFF] mt-1">
              Enhance your journey with exclusive products from CLUB36.
            </p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1.5 mt-3 text-xs font-semibold text-white">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                Boost Your Earnings
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                Unlock Special Benefits
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                Be a Priority Member
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={scrollToProducts}
          className="club-btn-gold px-6 py-3 rounded-full text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
        >
          Explore Products →
        </button>
      </div>

      {/* 4 Product Cards */}
      <div
        ref={gridRef}
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        {DIGITAL_PRODUCTS.map((product) => {
          const isPurple = product.border === 'purple' || product.border === 'magenta';
          return (
            <div
              key={product.id}
              className={`${
                isPurple ? 'club-card-purple' : 'club-card'
              } p-5 flex flex-col items-center text-center hover:-translate-y-1`}
            >
              <div className="my-1">
                <ProductEmblem type={product.icon} size={108} />
              </div>
              <h3 className="font-display font-bold text-lg text-white mt-2">
                {product.name}
              </h3>
              <p className="text-xs text-[#B8C9E8] mt-1 min-h-[32px]">
                {product.desc}
              </p>
              <p className="font-display font-bold text-2xl text-white mt-3 tabular-nums">
                ${product.price}{' '}
                <span className="text-sm font-semibold text-[#D6E4FF]">USDT</span>
              </p>

              <button
                type="button"
                onClick={() => setSelectedProduct(product)}
                className="club-btn-gold-outline mt-4 w-full py-2.5 px-4 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                Buy Now →
              </button>
            </div>
          );
        })}
      </div>

      {/* Purchase History + Product Benefits */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <SectionCard
          title="Purchase History"
          icon={History}
          className="xl:col-span-7"
          action={
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#00D9F5]">
              {purchases.length} Orders <ArrowRight className="w-3.5 h-3.5" />
            </span>
          }
        >
          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full min-w-[500px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#00A0FF]/25 text-xs font-semibold text-[#B8C9E8]">
                  <th className="py-2.5 pr-3">Date &amp; Time</th>
                  <th className="py-2.5 px-3">Product</th>
                  <th className="py-2.5 px-3">Amount</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 pl-3 text-right">Transaction</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#00A0FF]/15 text-xs sm:text-sm">
                {purchases.map((row) => (
                  <tr key={row.id} className="hover:bg-white/[0.04]">
                    <td className="py-3 pr-3 text-[#B8C9E8] whitespace-nowrap">{row.date}</td>
                    <td className="py-3 px-3 text-white font-medium whitespace-nowrap">
                      {row.product}
                    </td>
                    <td className="py-3 px-3 font-mono-num text-white whitespace-nowrap">
                      {row.amount}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <StatusBadge status={row.status} />
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => copyText(row.hash, `Order hash ${row.hash} copied.`)}
                        className="inline-flex items-center gap-1 text-[#00D9F5] hover:text-white cursor-pointer"
                        title="Copy hash"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard
          title="Product Benefits"
          icon={Star}
          iconClass="text-amber-400"
          className="xl:col-span-5"
        >
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 my-auto">
            <ul className="space-y-3 text-sm text-[#E2EEFF] flex-1">
              {[
                'Earn more with premium features',
                'Get exclusive rewards & bonuses',
                'Access to special events',
                'Priority customer support',
              ].map((b) => (
                <li key={b} className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <img
              src={ASSETS.trophy}
              alt="CLUB36 Product Rewards Trophy"
              className="w-36 h-36 object-contain rounded-xl club-blend-image shrink-0"
              referrerPolicy="no-referrer"
            />
          </div>
        </SectionCard>
      </div>

      {/* Bottom Info */}
      <div className="club-card px-4 py-3 flex items-center gap-3 text-xs sm:text-sm text-[#D6E4FF]">
        <Info className="w-5 h-5 text-[#00D9F5] shrink-0" />
        <span>
          Digital product purchases in this preview update your local demo balance and Purchase History immediately.
        </span>
      </div>

      {/* Confirm Purchase Modal */}
      <Modal
        open={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        title={selectedProduct ? `Purchase ${selectedProduct.name}` : ''}
        subtitle="Demo checkout confirmation — no real funds are charged."
      >
        {selectedProduct && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-3.5 rounded-xl bg-[#04113A] border border-[#00A0FF]/35">
              <ProductEmblem type={selectedProduct.icon} size={56} />
              <div>
                <p className="font-display font-bold text-white">{selectedProduct.name}</p>
                <p className="font-mono-num font-bold text-[#00F0FF] text-lg">
                  ${selectedProduct.price}.00 USDT
                </p>
              </div>
            </div>
            <ul className="space-y-2 text-xs text-[#E2EEFF]">
              {selectedProduct.perks.map((p) => (
                <li key={p} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  {p}
                </li>
              ))}
            </ul>
            <p className="text-xs text-[#9BB4DC] tabular-nums">
              Available demo wallet balance: ${user.walletBalance.toFixed(2)} USDT
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="flex-1 py-2.5 rounded-xl border border-[#00A0FF]/40 text-[#D6E4FF] hover:text-white text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmPurchase}
                className="club-btn-gold flex-1 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
              >
                Confirm Purchase
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
