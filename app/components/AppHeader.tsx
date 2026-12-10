import { AppBar, Box, Stack, Toolbar } from "@mui/material";
import Link from "next/link";
import Image from "next/image";
import { getUser } from "@/lib/auth/user";
import { LogoutButton } from "@/app/components/LogoutButton";
import styles from "./AppHeader.module.css";

export const AppHeader = async () => {
  const { session } = await getUser();

  return (
    <Box sx={{ width: "100%" }}>
      <AppBar
        position="static"
        sx={{ alignItems: "center", display: "flex", width: "100%" }}
      >
        <Toolbar
          sx={{
            py: 1,
            justifyContent: "space-between",
            maxWidth: 1080,
            width: "100%",
          }}
        >
          <Link href="/">
            <Image src="/icon.png" alt="App icon" width={50} height={50} />
          </Link>
          <Stack direction="row" className={styles.actions}>
            {!session && (
              <Link
                href="/login"
                className={`${styles.button} ${styles.secondary}`}
              >
                Войти
              </Link>
            )}

            {session && (
              <Link
                className={`${styles.button} ${styles.primary}`}
                href="/add-event"
                aria-label="Добавить событие"
              >
                <span aria-hidden="true" className={styles.plus}>
                  +
                </span>
                <span className={styles.fullLabel}>Добавить событие</span>
                <span className={styles.shortLabel}>Событие</span>
              </Link>
            )}

            {session && <LogoutButton />}
          </Stack>
        </Toolbar>
      </AppBar>
    </Box>
  );
};
