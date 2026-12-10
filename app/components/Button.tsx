import { ReactNode } from "react";
import { Button as MuiButton } from "@mui/material";

export const Button = ({
  href,
  onClick,
  children,
  variant = "primary",
  type = "button",
}: {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "ghost";
  type?: HTMLButtonElement["type"];
}) => {
  return (
    <MuiButton
      variant={variant === "primary" ? "contained" : "outlined"}
      href={href}
      onClick={onClick}
      type={type}
      {...(href?.startsWith("http")
        ? { target: "_blank", rel: "noopener noreferrer" }
        : {})}
    >
      {children}
    </MuiButton>
  );
};
