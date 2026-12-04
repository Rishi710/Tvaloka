"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MAGIC_CHECKOUT_ENABLED, startMagicCheckout, type MagicCheckoutItem } from "./magicCheckout";
import { pixelInitiateCheckout, toContentId } from "./pixel";
import { createCart } from "./shopify/queries/cart";

export type CheckoutItem = MagicCheckoutItem & { currencyCode?: string };

/**
 * Takes a set of lines to payment: Razorpay Magic Checkout when it's enabled,
 * otherwise (or if it can't open) Shopify's own checkout. Used by the cart's
 * Checkout button and the product page's Buy Now button.
 */
export function useCheckout({ onPaid }: { onPaid?: () => void } = {}) {
  const router = useRouter();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  // Coming back with the browser's Back button can restore the page as it was
  // left, mid-redirect: make the button usable again.
  useEffect(() => {
    function onPageShow(event: PageTransitionEvent) {
      if (event.persisted) setIsCheckingOut(false);
    }
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  async function startCheckout(items: CheckoutItem[]) {
    if (items.length === 0) return;
    setCheckoutError(null);
    setIsCheckingOut(true);
    pixelInitiateCheckout({
      contentIds: items.map((item) => toContentId(item.productId, item.variantId)),
      numItems: items.reduce((sum, item) => sum + item.quantity, 0),
      value: items.reduce((sum, item) => sum + item.priceAmount * item.quantity, 0),
      currencyCode: items[0]?.currencyCode,
    });

    if (MAGIC_CHECKOUT_ENABLED) {
      try {
        await startMagicCheckout(items, {
          onPaid: () => {
            onPaid?.();
            setIsCheckingOut(false);
            router.push("/order-confirmation");
          },
          onDismiss: () => setIsCheckingOut(false),
        });
        return;
      } catch (error) {
        // Magic Checkout couldn't open (not linked yet, blocked, API error):
        // carry on to the normal Shopify checkout below.
        console.error("Magic Checkout unavailable, using Shopify checkout:", error);
      }
    }

    try {
      const cart = await createCart(
        items.map((item) => ({ merchandiseId: item.variantId, quantity: item.quantity })),
      );
      if (!cart?.checkoutUrl) {
        throw new Error("No checkout URL returned");
      }
      window.location.href = cart.checkoutUrl;
    } catch (error) {
      console.error("Failed to start Shopify checkout:", error);
      setCheckoutError("We couldn't start checkout just now. Please try again.");
      setIsCheckingOut(false);
    }
  }

  return { startCheckout, isCheckingOut, checkoutError };
}
