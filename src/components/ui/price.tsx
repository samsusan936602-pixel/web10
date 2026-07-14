export interface PriceProps {
  amount: number;
  currency: "USD";
}

export function Price({ amount, currency }: PriceProps) {
  return (
    <span>
      {new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount / 100)}
    </span>
  );
}
