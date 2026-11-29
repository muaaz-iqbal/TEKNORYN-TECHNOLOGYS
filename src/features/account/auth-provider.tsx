"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import {
  onIdTokenChanged,
  reload,
  getIdTokenResult,
  type User,
  type Auth,
} from "firebase/auth";
import { getClientAuth } from "@/lib/firebase/client";
import { webConfig } from "@/lib/firebase/config";
import { authErrorMessage, hasAdminAccess } from "@/lib/firebase/auth-policy";
type AccountState = {
  status: "loading" | "ready" | "unconfigured" | "error";
  auth: Auth | null;
  user: User | null;
  verified: boolean;
  isAdmin: boolean;
  error: string;
};
const initial: AccountState = {
  status: webConfig ? "loading" : "unconfigured",
  auth: null,
  user: null,
  verified: false,
  isAdmin: false,
  error: "",
};
const AccountContext = createContext<
  (AccountState & { refresh: () => Promise<void> }) | null
>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AccountState>(initial);
  useEffect(() => {
    if (!webConfig) return;
    let active = true;
    let unsubscribe: (() => void) | undefined;
    let revision = 0;
    getClientAuth()
      .then((auth) => {
        if (!active) return;
        unsubscribe = onIdTokenChanged(
          auth,
          async (user) => {
            const current = ++revision;
            // Immediately remove any prior account/privilege while a new token is checked.
            setState({
              status: "loading",
              auth,
              user: null,
              verified: false,
              isAdmin: false,
              error: "",
            });
            try {
              const token = user ? await getIdTokenResult(user) : null;
              if (active && current === revision)
                setState({
                  status: "ready",
                  auth,
                  user,
                  verified: !!user?.emailVerified,
                  isAdmin:
                    !!user &&
                    hasAdminAccess(user.emailVerified, token?.claims || {}),
                  error: "",
                });
            } catch (error) {
              if (active && current === revision)
                setState({
                  status: "error",
                  auth,
                  user: null,
                  verified: false,
                  isAdmin: false,
                  error: authErrorMessage(error),
                });
            }
          },
          (error) => {
            if (active)
              setState({
                status: "error",
                auth,
                user: null,
                verified: false,
                isAdmin: false,
                error: authErrorMessage(error),
              });
          },
        );
      })
      .catch((error) => {
        if (active)
          setState({
            ...initial,
            status: "error",
            error: authErrorMessage(error),
          });
      });
    return () => {
      active = false;
      revision++;
      unsubscribe?.();
    };
  }, []);
  const refresh = useCallback(async () => {
    const auth = await getClientAuth();
    const user = auth.currentUser;
    if (!user) throw new Error("No current user.");
    await reload(user);
    const token = await getIdTokenResult(user, true);
    // Never publish an account result after a sign-out/account switch.
    if (auth.currentUser?.uid !== user.uid) return;
    setState({
      status: "ready",
      auth,
      user,
      verified: user.emailVerified,
      isAdmin: hasAdminAccess(user.emailVerified, token.claims),
      error: "",
    });
  }, []);
  return (
    <AccountContext.Provider value={{ ...state, refresh }}>
      {children}
    </AccountContext.Provider>
  );
}
export function useAccount() {
  const context = useContext(AccountContext);
  if (!context) throw new Error("Account provider is required.");
  return context;
}
