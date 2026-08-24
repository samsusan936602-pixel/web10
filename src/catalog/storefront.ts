import {
  Archive,
  BookOpen,
  Coins,
  Layers3,
  Shield,
  type LucideIcon,
} from "lucide-react";
import type { ProductCategory } from "@/src/catalog/product-schema";

export interface StorefrontCategory {
  id: ProductCategory;
  name: string;
  description: string;
  icon: LucideIcon;
}

export const storefrontCategories: readonly StorefrontCategory[] = [
  {
    id: "card-protection",
    name: "Card protection",
    description: "Sleeves and rigid holders sized for raw cards.",
    icon: Shield,
  },
  {
    id: "graded-storage",
    name: "Graded storage",
    description: "Structured cases for encapsulated and graded cards.",
    icon: Archive,
  },
  {
    id: "binder-systems",
    name: "Binder systems",
    description: "Zip binders and pages for organized, protected access.",
    icon: BookOpen,
  },
  {
    id: "comic-protection",
    name: "Comic protection",
    description: "Resealable bags selected by publication era and fit.",
    icon: Layers3,
  },
  {
    id: "coin-stamp-storage",
    name: "Coin & stamp storage",
    description: "Archival cases for flips, capsules and paper collectibles.",
    icon: Coins,
  },
] as const;

export function categoryName(category: ProductCategory) {
  return storefrontCategories.find((entry) => entry.id === category)?.name ?? category;
}
