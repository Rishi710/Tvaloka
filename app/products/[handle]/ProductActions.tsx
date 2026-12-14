"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ShopifyProduct } from "../../lib/shopify/types";
import { useCart } from "../../components/CartContext";
import { CartQuantityStepper } from "../../components/CartQuantityStepper";
import { pixelCustomizeProduct } from "../../lib/pixel";
import { useCheckout } from "../../lib/useCheckout";
import { PurchaseAssurance } from "../../components/PurchaseAssurance";
import { StickyBuyBar, useScrolledPast } from "./StickyBuyBar";
import { BuyNowContent, buyNowButtonClass } from "../../components/PayButtonContent";
import { CartIcon, CheckIcon, CloseIcon, CopyIcon } from "../../components/icons";

function MinusIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function PlusIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function GiftIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="9" width="18" height="4" rx="1" />
      <path d="M5 13h14v7a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-7Z" />
      <path d="M12 9v12" />
      <path d="M12 9c-1.5-4-6.5-4.5-6.5-1.5C5.5 9.3 7.3 9 12 9Z" />
      <path d="M12 9c1.5-4 6.5-4.5 6.5-1.5C18.5 9.3 16.7 9 12 9Z" />
    </svg>
  );
}

function TagIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M11.6 3.4 20 11.8a2 2 0 0 1 0 2.8l-5.4 5.4a2 2 0 0 1-2.8 0L3.4 11.6a2 2 0 0 1-.6-1.4V4.4A1 1 0 0 1 3.8 3.4h5.8a2 2 0 0 1 2 0Z" />
      <circle cx="8" cy="8" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function InfoModal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-3 sm:p-5 md:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl bg-white p-6 text-left shadow-2xl sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-30 flex h-8 w-8 items-center justify-center rounded-full bg-black/[0.05] text-[#666666] transition-colors hover:bg-black/[0.1] hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
        >
          <CloseIcon className="h-4 w-4" />
        </button>

        <h3 className="font-display text-md uppercase tracking-wider text-primary">{title}</h3>

        <ul className="mt-4 space-y-4 text-sm leading-relaxed text-tertiary">{children}</ul>
      </div>
    </div>
  );
}

function OfferCouponCode({ code = "FIRST10" }: { code?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Fallback for older browsers
      const el = document.createElement("textarea");
      el.value = code;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-2.5">
      <div className="group flex items-center justify-between gap-2 rounded-lg border border-dashed border-[#F7E5B5]/80 bg-[#F7E5B5]/20 px-3 py-2 transition-all duration-150 hover:border-[#F7E5B5]/70 hover:bg-[#F7E5B5]/40">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[11px] font-medium text-tertiary">Use code:</span>
          <span
            className="font-mono text-xs sm:text-sm font-bold tracking-[0.18em] text-black select-text cursor-text"
            style={{ userSelect: "text" }}
          >
            {code}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={`Copy code ${code}`}
          className="flex items-center gap-1.5 rounded-md bg-[#F7E5B5]/80 px-2.5 py-1 text-xs font-semibold text-black transition-all duration-150 hover:bg-[#F7E5B5]/25 active:scale-95 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F7E5B5]"
        >
          {copied ? (
            <>
              <CheckIcon className="h-3.5 w-3.5" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <CopyIcon className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      {copied && (
        <p className="mt-1 text-[11px] font-medium text-[#73290a]">
          Copied to clipboard!
        </p>
      )}
    </div>
  );
}

interface ProductActionsProps {
  product: ShopifyProduct;
}

export function ProductActions({ product }: ProductActionsProps) {
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product.variants?.[0]?.id || ""
  );
  const [openPanel, setOpenPanel] = useState<"offers" | "whatsNew" | null>(null);

  const { addItem, items, updateQuantity } = useCart();

  // Buy Now pays for just this product; whatever is in the cart stays there.
  const { startCheckout, isCheckingOut, checkoutError } = useCheckout();

  useEffect(() => {
    if (!openPanel) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenPanel(null);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [openPanel]);

  const selectedVariant =
    product.variants?.find((v) => v.id === selectedVariantId) ||
    product.variants?.[0] ||
    null;

  // Once the chosen size is in the cart, the pre-add quantity picker and the
  // Add to Cart button give way to a − qty + control tied to the cart.
  const quantityInCart = selectedVariant
    ? (items.find((i) => i.variantId === selectedVariant.id)?.quantity ?? 0)
    : 0;

  const isAvailable =
    product.availableForSale && (selectedVariant?.availableForSale ?? true);

  // custom.size — a plain label (e.g. "200 ML"), not a set of options to pick
  // between, so it's a static value display rather than another picker.
  const sizeValue = product.metafields?.find((m) => m.key === "size")?.value;

  // custom.size_option — the same product in other sizes. Each size is its own
  // product, so switching sizes means going to that sibling's page. This
  // product is always shown in the group, even if the field forgot to list it.
  const sizeChoices = (() => {
    const options = product.sizeOptions ?? [];
    if (options.length < 2) return [];
    const group = options.some((o) => o.handle === product.handle)
      ? options
      : [
          {
            id: product.id,
            handle: product.handle,
            title: product.title,
            size: sizeValue?.trim() || null,
            availableForSale: product.availableForSale,
          },
          ...options,
        ];
    return group.map((option) => ({
      ...option,
      label: option.size || option.title,
      isCurrent: option.handle === product.handle,
    }));
  })();

  const handleAddToCart = () => {
    if (!isAvailable || !selectedVariant) return;
    setAdding(true);
    addItem(product, selectedVariant.id, quantity);
    setTimeout(() => {
      setAdding(false);
    }, 400);
  };

  // The pinned bar appears once the page's own buttons have scrolled away.
  const buttonsEndRef = useRef<HTMLDivElement>(null);
  const showStickyBar = useScrolledPast(buttonsEndRef);
  const formatMoney = (amount: number, currency: string) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  const unitPrice = selectedVariant?.price ? parseFloat(selectedVariant.price.amount) : null;
  const unitCompareAt = selectedVariant?.compareAtPrice
    ? parseFloat(selectedVariant.compareAtPrice.amount)
    : null;
  const stickyCurrency = selectedVariant?.price?.currencyCode ?? "INR";

  const handleBuyNow = () => {
    if (!isAvailable || !selectedVariant) return;
    startCheckout([
      {
        variantId: selectedVariant.id,
        productId: product.id,
        // What the shopper sees: the cart count once added, else the picker.
        quantity: quantityInCart > 0 ? quantityInCart : quantity,
        title: product.title,
        variantTitle: selectedVariant.title === "Default Title" ? "" : selectedVariant.title,
        sizeLabel: sizeValue?.trim() || null,
        imageUrl: selectedVariant.image?.url ?? product.featuredImage?.url ?? null,
        priceAmount: parseFloat(selectedVariant.price?.amount ?? "0"),
        currencyCode: selectedVariant.price?.currencyCode,
      },
    ]);
  };

  return (
    <div className="mt-8 space-y-5">
      {/* Variant Selector (if multiple variants exist) */}
      {product.variants && product.variants.length > 1 && (
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-primary mb-2">
            Size / Option
          </label>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((variant) => {
              const isSelected = variant.id === selectedVariantId;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariantId(variant.id)}
                  className={`rounded border px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition-colors ${isSelected
                    ? "border-black bg-black text-white"
                    : "border-[#dddddd] bg-white text-primary hover:border-black"
                    }`}
                >
                  {variant.title}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity Stepper + Size (custom.size metafield) + assurance pills, side by side */}
      <div className="flex flex-wrap items-end gap-2">
        {quantityInCart === 0 && (
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-primary mb-2">
            Quantity
          </label>
          <div className="inline-flex items-center rounded border border-[#dddddd] bg-white">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1 || !isAvailable}
              className="flex h-10 w-10 items-center justify-center text-primary transition-colors hover:bg-[#f5f5f5] disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-none"
              aria-label="Decrease quantity"
            >
              <MinusIcon className="h-3.5 w-3.5" />
            </button>
            <span className="w-12 text-center text-sm font-semibold text-primary select-none">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              disabled={!isAvailable}
              className="flex h-10 w-10 items-center justify-center text-primary transition-colors hover:bg-[#f5f5f5] disabled:opacity-30 disabled:cursor-not-allowed focus-visible:outline-none"
              aria-label="Increase quantity"
            >
              <PlusIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        )}

        {sizeChoices.length > 0 ? (
          <div>
            <span
              id="size-option-label"
              className="block text-xs font-semibold uppercase tracking-wider text-primary mb-2"
            >
              Size
            </span>
            <ul aria-labelledby="size-option-label" className="flex flex-wrap gap-2">
              {sizeChoices.map((option) => (
                <li key={option.id}>
                  <Link
                    href={`/products/${option.handle}`}
                    scroll={false}
                    onClick={() => {
                      if (!option.isCurrent) {
                        pixelCustomizeProduct({ id: option.id, title: option.title, size: option.label });
                      }
                    }}
                    aria-current={option.isCurrent ? "true" : undefined}
                    aria-label={
                      option.availableForSale ? option.label : `${option.label}, sold out`
                    }
                    className={`flex h-10 items-center rounded border px-4 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
                      option.isCurrent
                        ? "border-black bg-black text-white"
                        : "border-[#dddddd] bg-white text-primary hover:border-black"
                    } ${option.availableForSale ? "" : "opacity-50 line-through"}`}
                  >
                    {option.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : sizeValue ? (
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-primary mb-2">
              Size
            </label>
            <div className="flex h-10 items-center rounded border border-[#dddddd] bg-white px-4 text-sm font-semibold text-primary">
              {sizeValue}
            </div>
          </div>
        ) : null}

        {/* Assurance pills — same height and row as Quantity/Size, not a separate block */}
        <button
          type="button"
          onClick={() => setOpenPanel("offers")}
          aria-haspopup="dialog"
          aria-expanded={openPanel === "offers"}
          className="flex h-10 items-center gap-2 rounded bg-[#F7E5B5] px-4 text-xs font-bold uppercase tracking-wide text-primary transition-colors hover:bg-[#f2d998]"
        >
          <GiftIcon className="h-4 w-4 shrink-0" />
          Available Offers
        </button>
        <button
          type="button"
          onClick={() => setOpenPanel("whatsNew")}
          aria-haspopup="dialog"
          aria-expanded={openPanel === "whatsNew"}
          className="flex h-10 items-center gap-2 rounded bg-[#F7E5B5] px-4 text-xs font-bold uppercase tracking-wide text-primary transition-colors hover:bg-[#f2d998]"
        >
          <TagIcon className="h-4 w-4 shrink-0" />
          What&rsquo;s New
        </button>
      </div>

      {/* Available Offers modal */}
      {openPanel === "offers" && (
        <InfoModal title="Available Offers" onClose={() => setOpenPanel(null)}>
          <li>
            <div>
              <strong className="font-bold text-primary">10% off</strong> on your first purchase.
            </div>
            <OfferCouponCode code="FIRST10" />
          </li>
          <li className="pt-1">
            <strong className="font-bold text-primary">Free shipping</strong>{" "}
            on prepaid orders above &#8377;500.
          </li>
        </InfoModal>
      )}

      {/* What's New modal */}
      {openPanel === "whatsNew" && (
        <InfoModal title="What&rsquo;s New" onClose={() => setOpenPanel(null)}>
          <li>
            Discover our new{" "}
            <Link
              href="/baby-care"
              onClick={() => setOpenPanel(null)}
              className="font-bold text-primary underline underline-offset-2 hover:text-black"
            >
              Bachpan
            </Link>{" "}
            range specially crafted for your young ones&rsquo; delicate skin.
          </li>
          <li>
            Experience our intense moisturization expert{" "}
            <Link
              href="/products/jojoba-cold-pressed-oil-for-hair-skin-100-pure"
              onClick={() => setOpenPanel(null)}
              className="font-bold text-primary underline underline-offset-2 hover:text-black"
            >
              Jojoba
            </Link>{" "}
            and{" "}
            <Link
              href="/products/argan-cold-pressed-oil-for-hair-skin-100-pure"
              onClick={() => setOpenPanel(null)}
              className="font-bold text-primary underline underline-offset-2 hover:text-black"
            >
              Argan
            </Link>{" "}
            oil for velvety soft skin.
          </li>
        </InfoModal>
      )}

      {/* Add to Cart Action Button */}
      <div>
        {selectedVariant && quantityInCart > 0 ? (
          <CartQuantityStepper
            tone="solid"
            quantity={quantityInCart}
            title={product.title}
            onDecrease={() => updateQuantity(selectedVariant.id, quantityInCart - 1)}
            onIncrease={() => addItem(product, selectedVariant.id, 1)}
          />
        ) : (
        <button
          type="button"
          disabled={!isAvailable || adding}
          onClick={handleAddToCart}
          className="flex w-full items-center justify-center gap-2.5 rounded-[var(--radius-xs)] bg-action-onlight-bg py-4 text-sm font-semibold tracking-wider text-action-onlight-text uppercase transition-colors hover:bg-action-onlight-bg-hover disabled:bg-surface-muted disabled:text-tertiary disabled:cursor-not-allowed cursor-pointer"
        >
          {adding ? (
            <>
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent shrink-0" />
              <span>Adding...</span>
            </>
          ) : isAvailable ? (
            <>
              <CartIcon className="h-4 w-4 shrink-0" />
              <span>Add to Cart</span>
            </>
          ) : (
            <span>Sold Out</span>
          )}
        </button>
        )}

        {isAvailable && (
          <button
            type="button"
            onClick={handleBuyNow}
            disabled={isCheckingOut}
            className={`mt-3 ${buyNowButtonClass}`}
          >
            <BuyNowContent label={isCheckingOut ? "Please wait…" : "Buy Now"} busy={isCheckingOut} />
          </button>
        )}
        {checkoutError && (
          <p role="alert" className="mt-2 text-center text-xs font-semibold text-error">
            {checkoutError}
          </p>
        )}
        {/* Zero-height marker: once it scrolls off the top, the sticky bar shows. */}
        <div ref={buttonsEndRef} aria-hidden="true" />

        <PurchaseAssurance />
      </div>

      <StickyBuyBar
        visible={showStickyBar}
        title={product.title}
        price={unitPrice !== null ? formatMoney(unitPrice, stickyCurrency) : null}
        compareAtPrice={
          unitPrice !== null && unitCompareAt !== null && unitCompareAt > unitPrice
            ? formatMoney(unitCompareAt, stickyCurrency)
            : null
        }
        isAvailable={Boolean(isAvailable)}
        adding={adding}
        isCheckingOut={isCheckingOut}
        quantityInCart={quantityInCart}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
        onDecrease={() => selectedVariant && updateQuantity(selectedVariant.id, quantityInCart - 1)}
        onIncrease={() => selectedVariant && addItem(product, selectedVariant.id, 1)}
      />
    </div>
  );
}
