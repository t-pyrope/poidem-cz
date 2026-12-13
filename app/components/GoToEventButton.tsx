import { Button } from "@mui/material";
import { Instagram, Telegram } from "@mui/icons-material";
import { ThreadsIcon } from "@/app/components/ThreadsIcon";
import { FiExternalLink } from "react-icons/fi";

export const GoToEventButton = ({ link }: { link: string }) => {
  let hostname = "";
  try {
    hostname = new URL(link).hostname.replace(/^www\./, "");
  } catch {
    // Keep the generic icon for links without a valid URL.
  }

  const openIcon = hostname === "t.me" ? (
    <Telegram />
  ) : hostname === "threads.com" || hostname === "threads.net" ? (
    <ThreadsIcon />
  ) : hostname === "instagram.com" ? (
    <Instagram />
  ) : (
    <FiExternalLink />
  );

  return (
    <Button
      href={link}
      variant="contained"
      target="_blank"
      rel="noopener noreferrer"
      endIcon={openIcon}
    >
      Анонс организатора
    </Button>
  );
};
