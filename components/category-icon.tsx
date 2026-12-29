import {
  Briefcase,
  Car,
  Clapperboard,
  Gift,
  HeartPulse,
  MoreHorizontal,
  Receipt,
  ShoppingBag,
  TrendingUp,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Gaji: Briefcase,
  Bonus: Gift,
  Investasi: TrendingUp,
  Makan: UtensilsCrossed,
  Transportasi: Car,
  Tagihan: Receipt,
  Belanja: ShoppingBag,
  Hiburan: Clapperboard,
  Kesehatan: HeartPulse,
  Lainnya: MoreHorizontal,
};

export function CategoryIcon({ category, className }: { category: string; className?: string }) {
  const Icon = ICONS[category] ?? MoreHorizontal;
  return <Icon className={className} aria-hidden />;
}
