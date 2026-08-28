import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { AddSquare } from "iconsax-reactjs";
import { branchSchema, type BranchFormData } from "@/lib/validations/branch";
import { useCreateBranch } from "@/hooks/use-branch";

interface AddBranchModalProps {
  onBranchAdded?: () => void;
}

export function AddBranchModal({ onBranchAdded }: AddBranchModalProps) {
  const [isOpen, setIsOpen] = useState(false);

  const createBranchMutation = useCreateBranch();

  const form = useForm<BranchFormData>({
    resolver: zodResolver(branchSchema),
    defaultValues: {
      name: "",
      address: "",
      phone_number: "",
    },
  });

  async function onSubmit(_values: BranchFormData) {
    try {
      await createBranchMutation.mutateAsync(_values);
      setIsOpen(false);
      form.reset();
      onBranchAdded?.();
    } catch (error) {
      // Toast error TIDAK ditampilkan di sini -- useCreateBranch sudah
      // menampilkannya di onError dengan pesan asli dari backend (mis.
      // "Nama cabang sudah digunakan"). Menampilkan toast lagi di sini
      // cuma akan bikin user lihat 2 notifikasi sekaligus untuk 1 error
      // yang sama.
      console.error("Error creating branch:", error);
    }
  }

  const handleCancel = () => {
    setIsOpen(false);
    form.reset();
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="darkGreen">
          Tambah Cabang
          <AddSquare className="ml-auto" variant="Bold" size="20" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Tambah Cabang Baru</DialogTitle>
          <DialogDescription>
            Masukkan informasi cabang baru yang akan ditambahkan
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nama Cabang</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Masukkan nama cabang" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Alamat</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Masukkan alamat cabang" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone_number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nomor Telepon</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Masukkan nomor telepon" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="secondary"
                onClick={handleCancel}
                disabled={createBranchMutation.isPending}
              >
                Batal
              </Button>
              <Button
                type="submit"
                variant="darkGreen"
                disabled={createBranchMutation.isPending}
              >
                {createBranchMutation.isPending ? "Menyimpan..." : "Simpan"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
