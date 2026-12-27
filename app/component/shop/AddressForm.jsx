"use client";

import { Input, Select } from "../ui";
import { DISTRICTS } from "@/app/lib/format";

export const blankAddress = { recipient_name: "", recipient_phone: "", address_line1: "", upazila: "", district: "", postal_code: "" };
export default function AddressFields({ value: v, onChange }) {
  const on = (k) => ({ value: v[k] || "", onChange: (e) => onChange({ ...v, [k]: e.target.value }) });
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Input label="Full name" autoComplete="name" required maxLength={100} {...on("recipient_name")} />
      <Input label="Mobile number" type="tel" autoComplete="tel" placeholder="01XXXXXXXXX" required pattern="(\+?88)?01[3-9][0-9]{8}" title="An 11-digit Bangladeshi mobile number" {...on("recipient_phone")} />
      <Input wrap="sm:col-span-2" label="House, road and area" autoComplete="street-address" required minLength={5} maxLength={300} {...on("address_line1")} />
      <Select label="District" required {...on("district")}><option value="">Choose</option>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}</Select>
      <Input label="Upazila or thana" required maxLength={100} {...on("upazila")} />
      <Input label="Postcode (optional)" inputMode="numeric" autoComplete="postal-code" maxLength={10} {...on("postal_code")} />
    </div>
  );
}
