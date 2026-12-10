"use client";
import { signIn } from "next-auth/react";
import Image from "next/image";
import { Button } from "@mui/material";

export const SocialButton = ({ social }: { social: "github" | "google" }) => {
  return (
    <Button variant="outlined" onClick={() => signIn(social)}>
      <Image
        src={social === "google" ? "/g.png" : "/github.png"}
        alt="Logo"
        width={24}
        height={24}
      />
      {social === "google" ? "Продолжить с Google" : "Продолжить с GitHub"}
    </Button>
  );
};
