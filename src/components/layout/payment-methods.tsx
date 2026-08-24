import type { IconType } from "react-icons";
import {
  SiAmericanexpress,
  SiApplepay,
  SiMastercard,
  SiPaypal,
  SiVisa,
} from "react-icons/si";

type PaymentMethod = {
  label: string;
  Icon: IconType;
  color: string;
  iconClassName: string;
};

const paymentMethods: PaymentMethod[] = [
  {
    label: "Visa",
    Icon: SiVisa,
    color: "#1434cb",
    iconClassName: "h-5 w-10",
  },
  {
    label: "Mastercard",
    Icon: SiMastercard,
    color: "#eb001b",
    iconClassName: "h-6 w-9",
  },
  {
    label: "American Express",
    Icon: SiAmericanexpress,
    color: "#006fcf",
    iconClassName: "h-6 w-9",
  },
  {
    label: "PayPal",
    Icon: SiPaypal,
    color: "#003087",
    iconClassName: "h-6 w-9",
  },
  {
    label: "Apple Pay",
    Icon: SiApplepay,
    color: "#111111",
    iconClassName: "h-6 w-10",
  },
];

export function PaymentMethods() {
  return (
    <div
      role="group"
      aria-label="Accepted payment methods"
      className="flex flex-col gap-2 lg:items-center"
    >
      <p className="text-[10px] font-semibold tracking-[0.14em] text-[var(--graphite)] uppercase">
        Accepted payment methods
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {paymentMethods.map(({ label, Icon, color, iconClassName }) => (
          <span
            key={label}
            role="img"
            aria-label={label}
            title={label}
            className="inline-flex h-9 min-w-14 items-center justify-center rounded-md border border-[var(--ink)]/10 bg-white px-2.5 shadow-[0_1px_1px_rgba(21,32,41,0.06)]"
          >
            <Icon
              aria-hidden="true"
              focusable="false"
              className={iconClassName}
              color={color}
            />
          </span>
        ))}
      </div>
    </div>
  );
}
