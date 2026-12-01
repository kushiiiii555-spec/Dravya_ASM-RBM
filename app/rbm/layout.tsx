import type { Metadata } from "next";
import { RBMSidebar } from "@/components/rbm-sidebar";

export const metadata: Metadata = {
  title: "Dravya Healthcare — Regional Business Hub",
  description: "Regional Business Manager Dashboard",
};

export default function RBMLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex h-screen w-full overflow-hidden">
      <RBMSidebar />
      <main className="flex-1 h-screen overflow-y-auto overflow-x-hidden relative">
        {children}
      </main>
    </div>
  );
}
