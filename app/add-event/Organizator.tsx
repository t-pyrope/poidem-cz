import { z } from "zod";
import { eventSchema } from "@/lib/validation";
import { useState } from "react";
import { FormControlLabel, Switch, TextField } from "@mui/material";
import { UseFormRegister, UseFormSetValue } from "react-hook-form";

export const Organizator = ({
  register,
  setValue,
}: {
  register: UseFormRegister<z.input<typeof eventSchema>>;
  setValue: UseFormSetValue<z.input<typeof eventSchema>>;
}) => {
  const [isOrganization, setIsOrganization] = useState(false);

  return (
    <>
      <FormControlLabel
        control={
          <Switch
            value={isOrganization}
            onChange={() => {
              setValue(isOrganization ? "organization" : "organizer", "");
              setIsOrganization(!isOrganization);
            }}
          />
        }
        label="Мероприятие проводит организация"
      />

      {isOrganization ? (
        <TextField label="Название организации" {...register("organization")} />
      ) : (
        <TextField label="Организатор" {...register("organizer")} />
      )}
    </>
  );
};
