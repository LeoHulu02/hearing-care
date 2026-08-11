"use client";

import { useState } from "react";

import { deleteCustomerAction } from "@/actions/catalog";
import { CustomerForm } from "@/components/customers/customer-form";
import { Button } from "@/components/ui/button";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import {
  Dialog,
  DialogBody,
  DialogHeader,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  EmptyState,
  Table,
  TBody,
  Td,
  Th,
  THead,
  Tr,
} from "@/components/ui/table";
import type { Profile } from "@/lib/types";

export function CustomersAdminClient({
  customers,
  from,
  until,
}: {
  customers: Profile[];
  from?: string;
  until?: string;
}) {
  const [editCustomer, setEditCustomer] = useState<Profile | null>(null);
  const [deleteCustomer, setDeleteCustomer] = useState<Profile | null>(null);

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Customers</h1>
          <p className="page-desc">Pelanggan terdaftar.</p>
        </div>
      </div>

      <form className="mb-4 flex flex-wrap items-end gap-3 border border-border bg-surface p-4">
        <Input type="date" name="from" defaultValue={from} className="w-auto" />
        <Input type="date" name="until" defaultValue={until} className="w-auto" />
        <Button type="submit" variant="secondary" size="sm">
          Filter
        </Button>
      </form>

      {customers.length === 0 ? (
        <div className="surface">
          <EmptyState title="No customers yet" />
        </div>
      ) : (
        <Table>
          <THead>
            <tr>
              <Th>Customer</Th>
              <Th>Email</Th>
              <Th>Phone</Th>
              <Th>Registered</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </THead>
          <TBody>
            {customers.map((customer) => (
              <Tr key={customer.id}>
                <Td>
                  <p className="font-medium">{customer.full_name}</p>
                </Td>
                <Td>{customer.email}</Td>
                <Td className="text-foreground-secondary">
                  {customer.phone || "—"}
                </Td>
                <Td className="text-foreground-secondary">
                  {new Date(customer.created_at).toLocaleString("id-ID")}
                </Td>
                <Td>
                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => setEditCustomer(customer)}
                    >
                      Edit
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="danger"
                      onClick={() => setDeleteCustomer(customer)}
                    >
                      Delete
                    </Button>
                  </div>
                </Td>
              </Tr>
            ))}
          </TBody>
        </Table>
      )}

      <Dialog
        open={!!editCustomer}
        onOpenChange={(open) => !open && setEditCustomer(null)}
      >
        <DialogHeader
          title="Edit customer"
          description="Perbarui kontak. Role tetap customer."
        />
        <DialogBody>
          {editCustomer ? (
            <CustomerForm
              key={editCustomer.id}
              customer={editCustomer}
              onCancel={() => setEditCustomer(null)}
              onSuccess={() => setEditCustomer(null)}
            />
          ) : null}
        </DialogBody>
      </Dialog>

      <ConfirmDeleteDialog
        open={!!deleteCustomer}
        onOpenChange={(open) => !open && setDeleteCustomer(null)}
        title="Hapus customer?"
        description={`Hapus "${deleteCustomer?.full_name ?? ""}". Pesanan terkait juga akan ikut terhapus.`}
        onConfirm={async () => {
          if (!deleteCustomer) return { error: "Customer tidak valid." };
          return deleteCustomerAction(deleteCustomer.id);
        }}
      />
    </>
  );
}
