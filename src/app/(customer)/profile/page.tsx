import { LogoutButton } from "@/components/auth/logout-button";
import { ProfileForm } from "@/components/profile/profile-form";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user!.id)
    .maybeSingle();

  return (
    <div>
      <div className="mb-6 md:mb-8">
        <h1 className="page-title">Profil</h1>
        <p className="page-desc">Perbarui nama, telepon, atau password.</p>
      </div>
      {data ? (
        <ProfileForm profile={data as Profile} />
      ) : (
        <p className="text-sm text-danger">Profil tidak ditemukan.</p>
      )}

      <div className="mt-8 max-w-[720px] border-t border-border pt-6 md:hidden">
        <p className="mb-3 text-sm text-foreground-secondary">
          Selesai memakai aplikasi?
        </p>
        <LogoutButton label="Keluar dari akun" />
      </div>
    </div>
  );
}
