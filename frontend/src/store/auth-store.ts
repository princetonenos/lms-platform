import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User, TokenPair, Institution, LoginCredentials, RegisterData } from "@/types/auth";
import { api } from "@/lib/api/client";
import { disconnectSocket, reconnectSocket } from "@/lib/socket";

interface AuthStore extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User | null) => void;
  setTenant: (tenant: Institution | null) => void;
  setLoading: (loading: boolean) => void;
}

interface AuthState {
  user: User | null;
  token: TokenPair | null;
  tenant: Institution | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const initialState: AuthState = {
  user: null,
  token: null,
  tenant: null,
  isAuthenticated: false,
  isLoading: false,
};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      login: async (credentials) => {
        set({ isLoading: true });
        try {
          const response = await api.post<{
            data: {
              user: User;
              tokens: TokenPair;
              tenant: Institution | null;
            };
          }>("/auth/login", credentials);

          const { user, tokens, tenant } = response.data;

          localStorage.setItem("access_token", tokens.accessToken);
          localStorage.setItem("refresh_token", tokens.refreshToken);
          if (tenant) {
            localStorage.setItem("tenant_id", tenant.id);
          }

          set({
            user,
            token: tokens,
            tenant,
            isAuthenticated: true,
            isLoading: false,
          });

          // Connect socket after successful login
          reconnectSocket();
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      register: async (data) => {
        set({ isLoading: true });
        try {
          await api.post("/auth/register", data);
          set({ isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: async () => {
        try {
          await api.post("/auth/logout", {
            refreshToken: get().token?.refreshToken,
          });
        } catch {
          // Ignore error
        } finally {
          disconnectSocket();
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          localStorage.removeItem("tenant_id");
          set({ ...initialState });
        }
      },

      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setTenant: (tenant) => set({ tenant }),
      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        tenant: state.tenant,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
