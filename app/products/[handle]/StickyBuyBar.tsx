"use client";

import { useEffect, useState, type RefObject } from "react";
import { CartQuantityStepper } from "../../components/CartQuantityStepper";
import { CartIcon } from "../../components/icons";

/**
 * True once the element has scrolled up past the top of the screen. Checked on
 * scroll rather than with an IntersectionObserver, which misses quick jumps
 * (back to top, anchor links) that skip over the element between frames.
 */
export function useScrolledPast(ref: RefObject<HTMLElement | null>): boolean {
  const [past, setPast] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setPast(el.getBoundingClientRect().top < 0);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ref]);

  return past;
}

interface StickyBuyBarProps {
  visible: boolean;
  title: string;
  price: string | null;
  compareAtPrice: string | null;
  isAvailable: boolean;
  adding: boolean;
  isCheckingOut: boolean;
  quantityInCart: number;
  onAddToCart: () => void;
  onBuyNow: () => void;
  onDecrease: () => void;
  onIncrease: () => void;
}

/**
 * Bar pinned to the bottom of the screen once the page's own Add to Cart and
 * Buy Now buttons have scrolled out of view, so buying is always one tap away.
 */
export function StickyBuyBar({
  visible,
  title,
  price,
  compareAtPrice,
  isAvailable,
  adding,
  isCheckingOut,
  quantityInCart,
  onAddToCart,
  onBuyNow,
  onDecrease,
  onIncrease,
}: StickyBuyBarProps) {
  // Lets the rest of the page make room for the bar (see globals.css).
  useEffect(() => {
    if (!visible) return;
    document.body.setAttribute("data-sticky-bar", "true");
    return () => document.body.removeAttribute("data-sticky-bar");
  }, [visible]);

  const buttonBase =
    "flex min-h-10 items-center justify-center gap-2 rounded-[var(--radius-xs)] px-4 text-xs font-semibold uppercase tracking-wider transition-colors disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-6";

  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-x-0 bottom-0 z-30 bg-black text-white shadow-[0_-4px_16px_rgba(0,0,0,0.18)] transition-[transform,visibility] duration-[var(--motion-fast)] ease-out ${
        visible ? "visible translate-y-0" : "invisible translate-y-full"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:gap-6 sm:px-6 lg:px-8">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold sm:text-sm">{title}</p>
          {price && (
            <p className="mt-0.5 flex items-baseline gap-2">
              <span className="text-sm font-bold sm:text-base">{price}</span>
              {compareAtPrice && (
                <span className="text-xs text-white/60 line-through">{compareAtPrice}</span>
              )}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {!isAvailable ? (
            <span className="text-xs font-semibold uppercase tracking-wider text-white/70">Sold Out</span>
          ) : (
            <>
              {quantityInCart > 0 ? (
                <div className="w-28 sm:w-32">
                  <CartQuantityStepper
                    quantity={quantityInCart}
                    title={title}
                    onDecrease={onDecrease}
                    onIncrease={onIncrease}
                  />
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onAddToCart}
                  disabled={adding}
                  tabIndex={visible ? 0 : -1}
                  className={`${buttonBase} bg-white text-black hover:bg-[#e8e8e8]`}
                >
                  <CartIcon className="hidden h-4 w-4 shrink-0 sm:block" />
                  <span>{adding ? "Adding…" : "Add to cart"}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onBuyNow}
                disabled={isCheckingOut}
                tabIndex={visible ? 0 : -1}
                className={`${buttonBase} border border-white text-white hover:bg-white hover:text-black`}
              >
                <span>{isCheckingOut ? "Please wait…" : "Buy now"}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
