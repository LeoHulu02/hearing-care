import { AuthBrandPanel } from "@/components/auth/auth-shell";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen bg-background">
      <div className="auth-page-wash pointer-events-none absolute inset-0 lg:hidden" />
      <AuthBrandPanel />
      <div className="relative flex min-h-screen flex-1 flex-col justify-center px-5 py-12 sm:px-8 lg:px-12 xl:px-20">
        {children}
      </div>
    </div>
  );
}
