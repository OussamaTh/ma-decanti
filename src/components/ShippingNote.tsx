import { Truck } from "lucide-react";
import { SHIPPING_TEXT } from "@/lib/utils";

/** Phrase de livraison, affichée quand la livraison est activée dans l'admin. */
export default function ShippingNote({ className = "" }: { className?: string }) {
  return (
    <p className={`flex items-center gap-1.5 text-xs text-sage ${className}`}>
      <Truck size={14} className="shrink-0 text-amber-deep" aria-hidden />
      {SHIPPING_TEXT}
    </p>
  );
}
