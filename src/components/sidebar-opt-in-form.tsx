"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import axios from "@/lib/axios";

export function SidebarOptInForm() {
  const router = useRouter();
  const pathname = usePathname();

  const [loading, setLoading] = useState(false);

  // როდესაც გვერდი შეიცვლება, Loading განულდეს
  useEffect(() => {
    setLoading(false);
  }, [pathname]);

  const handleLogout = async () => {
    if (loading) return;

    setLoading(true);

    try {
      await axios.post("/features/auth/api/logout");

      router.replace("/features/auth/pages/login");
      router.refresh();
    } catch (err) {
      console.error("Logout error:", err);
      setLoading(false);
    }
  };

  return (
    <Button
      onClick={handleLogout}
      disabled={loading}
      className="w-full bg-sidebar-primary text-sidebar-primary-foreground shadow-none cursor-pointer"
    >
      <LogOut />
      {loading ? "Logging out..." : "Logout"}
    </Button>
  );
}