"use client";

import { useState, type FormEvent } from "react";
import { go } from "../../lib/fridge/navigate";
import { addressReady, fieldError, privacyBody, trimAddress } from "../../lib/fridge/account";
import { useFridge } from "../../lib/fridge/store";
import { Button } from "../ui/button";
import { TextField } from "../ui/text-field";
import { AccountFrame, NoteCard, SubBar } from "./account-bits";

type Field = "street" | "apartment" | "district";

export function AddressScreen() {
  const { address, saveAddress, setNotice } = useFridge();
  const [draft, setDraft] = useState(address);
  const [touched, setTouched] = useState<Record<Field, boolean>>({ street: false, apartment: false, district: false });
  const district = draft.district.trim() || address.district;

  function save(event: FormEvent) {
    event.preventDefault();
    if (!addressReady(draft)) {
      setTouched({ street: true, apartment: true, district: true });
      return;
    }
    saveAddress(trimAddress(draft));
    setNotice("Address saved", "Success");
    go("/account");
  }

  return (
    <AccountFrame
      header={<SubBar title="Pickup address" />}
      footer={
        <footer style={{ padding: "var(--space-inset-sm) var(--space-inset-md) var(--space-inset-lg)" }}>
          <Button form="address-form" type="submit" variant="Primary" size="LG" label="Save address" disabled={!addressReady(draft)} style={{ width: "100%" }} />
        </footer>
      }
    >
      <form id="address-form" onSubmit={save}>
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-md)", padding: "var(--space-inset-sm) var(--space-inset-md) var(--space-inset-lg)" }}>
          <NoteCard title="Only the neighbor you accept sees this" body={privacyBody(district)} />
          <AddressField label="Street and number" field="street" value={draft.street} touched={touched.street} onChange={(street) => setDraft({ ...draft, street })} onBlur={() => setTouched({ ...touched, street: true })} />
          <AddressField label="Apartment, floor or building" field="apartment" value={draft.apartment} touched={touched.apartment} onChange={(apartment) => setDraft({ ...draft, apartment })} onBlur={() => setTouched({ ...touched, apartment: true })} />
          <AddressField label="District" field="district" value={draft.district} touched={touched.district} onChange={(next) => setDraft({ ...draft, district: next })} onBlur={() => setTouched({ ...touched, district: true })} />
          <AddressField label="Note for the neighbor (optional)" value={draft.note} helper="Shown in the chat with your address." onChange={(note) => setDraft({ ...draft, note })} />
        </div>
      </form>
    </AccountFrame>
  );
}

function AddressField({
  label,
  field,
  value,
  touched = false,
  helper,
  onChange,
  onBlur,
}: {
  label: string;
  field?: Field;
  value: string;
  touched?: boolean;
  helper?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
}) {
  const invalid = Boolean(field && touched && !value.trim());
  return (
    <TextField
      size="MD"
      state={invalid ? "Error" : value.trim() ? "Filled" : "Default"}
      label={label}
      required={Boolean(field)}
      value={value}
      showHelper={invalid || Boolean(helper)}
      helperText={invalid && field ? fieldError(field) : helper}
      onChange={onChange}
      onBlur={onBlur}
    />
  );
}
