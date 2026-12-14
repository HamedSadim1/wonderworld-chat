import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type TableProps = {
  children: ReactNode;
  className?: string;
};

/** A plain data table with hairline rows. */
export const Table = ({ children, className }: TableProps) => (
  <table
    className={cn(
      "w-full border-collapse text-left font-sans text-sm",
      className
    )}
  >
    {children}
  </table>
);

type ThProps = {
  children: ReactNode;
  scope?: "col" | "row";
  className?: string;
};

export const Th = ({ children, scope = "col", className }: ThProps) => (
  <th scope={scope} className={cn("py-2 pr-4 font-medium", className)}>
    {children}
  </th>
);

type TdProps = {
  children: ReactNode;
  className?: string;
};

export const Td = ({ children, className }: TdProps) => (
  <td className={cn("py-2 pr-4", className)}>{children}</td>
);
