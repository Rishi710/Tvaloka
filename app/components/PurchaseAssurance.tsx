/**
 * Payment options and delivery promises shown under the product page's Buy Now.
 *
 * Keep these true: the shipping lines repeat /shipping-policy, and the COD
 * numbers must match the rules set in Razorpay (Magic Checkout → Cash On Delivery).
 */
const COD_FEE = 99;
const COD_FEE_FROM = 500; // orders of this value and above pay the fee
const COD_LIMIT = 1500; // no COD from this value upwards

const chip =
  "flex h-7 items-center justify-center rounded-md border border-[#dddddd] bg-white px-2.5 text-xs font-medium text-primary";

function PaymentChips() {
  return (
    <ul aria-label="Accepted payment methods" className="mt-2 flex flex-wrap gap-2">
      <li className={chip}>UPI</li>
      <li className="flex h-7 w-11 items-center justify-center rounded-md bg-[#1434cb]">
        <span aria-hidden="true" className="text-[11px] font-extrabold italic tracking-tight text-white">
          VISA
        </span>
        <span className="sr-only">Visa</span>
      </li>
      <li className="flex h-7 w-11 items-center justify-center rounded-md bg-[#16161a]">
        <svg viewBox="0 0 32 20" className="h-4 w-6" aria-hidden="true">
          <circle cx="11" cy="10" r="9" fill="#eb001b" />
          <circle cx="21" cy="10" r="9" fill="#f79e1b" />
          <path d="M16 2.5a9 9 0 0 1 0 15 9 9 0 0 1 0-15z" fill="#ff5f00" />
        </svg>
        <span className="sr-only">Mastercard</span>
      </li>
      <li className="flex h-7 w-11 items-center justify-center rounded-md border border-[#dddddd] bg-white">
        <span aria-hidden="true" className="text-[10px] font-extrabold italic tracking-tight">
          <span className="text-[#1b3281]">Ru</span>
          <span className="text-[#f47b20]">Pay</span>
          <span className="text-[#017e44]">&rsaquo;</span>
        </span>
        <span className="sr-only">RuPay</span>
      </li>
      <li className={chip}>Net Banking</li>
      <li className={chip}>Wallets</li>
      <li className={chip}>Cash On Delivery</li>
    </ul>
  );
}

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="mt-0.5 h-4 w-4 shrink-0 text-primary"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const truck = (
  <>
    <path d="M3 6h11v10H3z" />
    <path d="M14 9h4l3 3.5V16h-7" />
    <circle cx="7" cy="17.5" r="1.8" />
    <circle cx="17" cy="17.5" r="1.8" />
  </>
);

const promises: Array<{ icon: React.ReactNode; text: string }> = [
  {
    icon: truck,
    text: "Free shipping across India: 3 to 5 business days in metro cities, up to 10 for remote pincodes",
  },
  {
    icon: (
      <>
        <rect x="3" y="6" width="18" height="12" rx="2" />
        <circle cx="12" cy="12" r="2.5" />
      </>
    ),
    text: `Cash on delivery available on orders below ₹${COD_LIMIT.toLocaleString("en-IN")}`,
  },
  {
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    text: "Dispatched within 1–2 business days",
  },
  { icon: truck, text: "Tracking link sent by email, SMS or WhatsApp" },
];

export function PurchaseAssurance() {
  return (
    <div className="mt-4">
      <p className="flex items-center gap-2 text-xs text-tertiary">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-3.5 w-3.5 shrink-0"
          aria-hidden="true"
        >
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
        Secure checkout. Pay your way:
      </p>

      <PaymentChips />

      <p className="mt-3 text-sm font-semibold text-primary">
        Pay online and skip the ₹{COD_FEE} COD charge on orders of ₹{COD_FEE_FROM} and above
      </p>

      <ul className="mt-3 space-y-2">
        {promises.map((promise) => (
          <li key={promise.text} className="flex items-start gap-2.5 text-sm leading-snug text-secondary">
            <Icon>{promise.icon}</Icon>
            {promise.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
