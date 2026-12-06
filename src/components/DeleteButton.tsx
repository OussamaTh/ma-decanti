"use client";

import { Trash2 } from "lucide-react";
import { deletePack, deleteProduct } from "@/lib/actions";

export default function DeleteButton({
  id,
  name,
  kind = "product",
}: {
  id: number;
  name: string;
  kind?: "product" | "pack";
}) {
  const action = (kind === "pack" ? deletePack : deleteProduct).bind(null, id);
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(`Supprimer « ${name} » définitivement ?`)) e.preventDefault();
      }}
    >
      <button className="rounded-md p-2 text-red-700 hover:bg-red-50" aria-label={`Supprimer ${name}`} title="Supprimer">
        <Trash2 size={16} />
      </button>
    </form>
  );
}
