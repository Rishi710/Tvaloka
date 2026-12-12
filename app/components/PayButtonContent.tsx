/** Inside of the "Checkout" / "Buy Now" buttons: label on the left and payment app marks on the right. */

/** Shared look of both pay buttons: same black style as Add to Cart, with label left and payment logos right. */
export const payButtonClass =
  "flex w-full items-center justify-between gap-3 rounded-[var(--radius-xs)] bg-action-onlight-bg px-4 py-2.5 text-sm font-semibold uppercase tracking-wider text-action-onlight-text transition-colors hover:bg-action-onlight-bg-hover disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black";

/** Buy Now: same shape as Add to Cart, a bolt icon and the label centred. */
export const buyNowButtonClass =
  "flex w-full items-center justify-center gap-2.5 rounded-[var(--radius-xs)] bg-action-onlight-bg py-4 text-sm font-semibold uppercase tracking-wider text-action-onlight-text transition-colors hover:bg-action-onlight-bg-hover disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black";

export function BuyNowContent({ label, busy = false }: { label: string; busy?: boolean }) {
  return (
    <>
      {busy ? (
        <span
          aria-hidden="true"
          className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      ) : (
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
          <path d="M13.5 2 4 13.5h6.5L9.5 22 20 9.5h-6.8L13.5 2z" />
        </svg>
      )}
      <span>{label}</span>
    </>
  );
}

const circle =
  "flex h-8 w-8 items-center justify-center rounded-full ring-1 ring-black/10 shadow-sm";

function PaymentLogos() {
  return (
    <span role="img" aria-label="Pay with Paytm, PhonePe or Google Pay" className="flex items-center">
      {/* Paytm */}
      <span aria-hidden="true" className={`${circle} relative z-10 bg-white`}>
        <span className="font-sans text-[8px] font-extrabold normal-case leading-none tracking-tighter">
          <span className="text-[#002970]">Pay</span>
          <span className="text-[#00baf2]">tm</span>
        </span>
      </span>
      {/* PhonePe */}
      <span aria-hidden="true" className={`${circle} relative z-20 -ml-1 bg-[#5f259f]`}>
        <span className="font-sans text-[15px] font-bold leading-none tracking-normal text-white">
          &#2346;&#2375;
        </span>
      </span>
      {/* Google Pay */}
      <span aria-hidden="true" className={`${circle} relative z-30 -ml-1.5 bg-white`}>
        <svg viewBox="0 0 48 48" className="h-4 w-4">
          <path
            fill="#EA4335"
            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
          />
          <path
            fill="#4285F4"
            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
          />
          <path
            fill="#FBBC05"
            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
          />
          <path
            fill="#34A853"
            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
          />
        </svg>
      </span>
    </span>
  );
}

export function PayButtonContent({ label, busy = false }: { label: string; busy?: boolean }) {
  return (
    <>
      <span className="flex min-h-8 items-center gap-2.5">
        {busy && (
          <span
            aria-hidden="true"
            className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        )}
        {label}
      </span>
      <PaymentLogos />
    </>
  );
}
