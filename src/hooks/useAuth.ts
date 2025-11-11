// Replit Auth integration - blueprint:javascript_log_in_with_replit
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { User } from "@shared/schema";

export function useAuth() {
  const queryClient = useQueryClient();
  
  const { data: user, isLoading } = useQuery<{ user: User }>({
    queryKey: ["/api/auth/me"],
    queryFn: async () => {
      const res = await fetch("/api/auth/me", { credentials: "include" });
      if (!res.ok) throw new Error("Not authenticated");
      return res.json();
    },
    retry: false,
  });

  const refreshUser = async () => {
    await queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
  };

  return {
    user: user?.user,
    isLoading,
    isAuthenticated: !!user?.user,
    refreshUser,
  };
}
