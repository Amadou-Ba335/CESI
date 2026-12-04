import { createContext, useContext } from "react";
import type { PageId } from "./types";

export interface NavOptions {
  doc?: string;
  citizen?: string;
  suspect?: string;
}

export interface Nav {
  page: PageId;
  options: NavOptions;
  go: (page: PageId, options?: NavOptions) => void;
}

export const NavContext = createContext<Nav | null>(null);

export function useNav(): Nav {
  const ctx = useContext(NavContext);
  if (!ctx) throw new Error("useNav doit être utilisé dans NavContext");
  return ctx;
}
