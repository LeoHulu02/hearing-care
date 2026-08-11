import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ProductFilters({
  q,
  stock,
}: {
  q?: string;
  stock?: string;
}) {
  return (
    <form
      className="mb-5 flex flex-col gap-3 border border-border bg-surface p-3 sm:mb-6 sm:flex-row sm:items-end sm:p-4"
      role="search"
      aria-label="Filter produk"
    >
      <div className="min-w-0 flex-1">
        <Label htmlFor="q">Cari</Label>
        <Input
          id="q"
          name="q"
          defaultValue={q}
          placeholder="Nama atau deskripsi…"
          autoComplete="off"
          inputMode="search"
        />
      </div>
      <div className="sm:w-40">
        <Label htmlFor="stock">Stok</Label>
        <Select id="stock" name="stock" defaultValue={stock ?? "all"}>
          <option value="all">Semua</option>
          <option value="in">In stock</option>
          <option value="out">Out of stock</option>
        </Select>
      </div>
      <div className="flex gap-2">
        <Button type="submit" className="flex-1 sm:flex-none">
          Filter
        </Button>
        {(q || (stock && stock !== "all")) && (
          <a href="/products" className="flex-1 sm:flex-none">
            <Button type="button" variant="secondary" className="w-full">
              Reset
            </Button>
          </a>
        )}
      </div>
    </form>
  );
}
