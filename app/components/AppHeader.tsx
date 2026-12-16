import { Suspense } from "react";
import { getCity, type City } from "@/lib/cities";
import { CitySwitcher } from "./CitySwitcher";
import { AppBar, Box, Stack, Toolbar } from "@mui/material";
import Link from "next/link";
import Image from "next/image";
import { getUser } from "@/lib/auth/user";
import { LogoutButton } from "@/app/components/LogoutButton";
import styles from "./AppHeader.module.css";

export const AppHeader = async ({
  city = getCity("prague"),
}: {
  city?: City;
}) => {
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
            px: { xs: 1, sm: 2 },
            flexWrap: "wrap",
            rowGap: 1,
            justifyContent: "space-between",
            maxWidth: 1080,
            width: "100%",
          }}
        >
          <Stack direction="row" sx={{ alignItems: "center" }} spacing={1}>
            <Link href={city.path} aria-label={`Пойдём — ${city.name}`}>
              <Image src="/icon.png" alt="App icon" width={50} height={50} />
            </Link>
            <Suspense fallback={<span>{city.name}</span>}>
              <CitySwitcher city={city} />
            </Suspense>
          </Stack>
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
                href={`/add-event?city=${city.id}`}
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
