import { PropsWithChildren } from "react";

interface NeomorphicShellProps extends PropsWithChildren {
  className?: string;
}

export const NeomorphicShell = ({ children, className = "" }: NeomorphicShellProps) => {
  return (
    <div
      className={[
        "rounded-3xl bg-[var(--neo-surface)]",
        "shadow-[12px_12px_24px_var(--neo-shadow-dark),-12px_-12px_24px_var(--neo-shadow-light)]",
        className,
      ].join(" ")}
    >
      {children}
    </div>
  );
};
