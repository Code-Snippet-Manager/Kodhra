"use client";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
export default function GoogleOneTap() {
  const router = useRouter();
  const initialized = useRef(false);
  const { data: session, isPending } = authClient.useSession();
  useEffect(() => {
    if (isPending || session || initialized.current) return;
    initialized.current = true;
    authClient.oneTap({
      callbackURL: "/dashboard",
      fetchOptions: {
        onSuccess: () => {
          router.replace("/dashboard");
        },
      },
      onPromptNotification: (notification) => {
        console.log("Google One Tap notification:", notification);
      },
    });
  }, [isPending, session, router]);
  return null;
}
