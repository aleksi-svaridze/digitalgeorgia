"use client";

import { GlobeIcon, ImagePlusIcon, SmartphoneIcon } from "lucide-react";
import { ComingSoon } from "@/components/ComingSoon";
import { Field } from "@/components/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { Dictionary } from "@/i18n/dictionaries/ka";
import type { Listing } from "@/lib/demo";

type ChoiceProps = { name: string; items: Record<string, string>; defaultValue?: string; placeholder?: string };

function Choice({ name, items, defaultValue, placeholder }: ChoiceProps) {
  return (
    <Select name={name} items={items} defaultValue={defaultValue ?? null} required>
      <SelectTrigger id={name} className="w-full">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(items).map(([value, label]) => (
          <SelectItem key={value} value={value}>{label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function NumberInput({ name, value }: { name: string; value?: number }) {
  return <Input id={name} name={name} type="number" min="0" inputMode="numeric" defaultValue={value} />;
}

type Props = { listing?: Listing; t: Dictionary["form"]; labels: Dictionary["labels"] };

/** Adds a listing, or edits the one passed in. Saving arrives with stage 2. */
export function ListingForm({ listing, t, labels }: Props) {
  const action = listing ? t.save : t.submit;

  return (
    <form className="grid gap-12">
      <section>
        <h2 className="text-xl font-bold">{t.what}</h2>
        {/* The type cannot change once a listing exists. */}
        <Tabs defaultValue={listing?.asset_type ?? "website"} className="mt-4 gap-6">
          <TabsList className="w-full max-w-md group-data-horizontal/tabs:h-12">
            <TabsTrigger value="website" disabled={listing?.asset_type === "mobile_app"}>
              <GlobeIcon />
              {t.website}
            </TabsTrigger>
            <TabsTrigger value="mobile_app" disabled={listing?.asset_type === "website"}>
              <SmartphoneIcon />
              {t.app}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="website" className="grid gap-5 sm:grid-cols-2">
            <Field id="category" label={t.category}>
              <Choice name="category" items={labels.categories} defaultValue={listing?.category} placeholder={t.choose} />
            </Field>
            <Field id="live_url" label={t.liveUrl}>
              <Input id="live_url" name="live_url" type="url" placeholder="https://" defaultValue={listing?.live_url} required />
            </Field>
            <Field id="monthly_traffic" label={t.traffic} hint={t.optional}>
              <NumberInput name="monthly_traffic" value={listing?.monthly_traffic} />
            </Field>
            <Field id="hosting" label={t.hosting} hint={t.optional}>
              <Input id="hosting" name="hosting" defaultValue={listing?.hosting} />
            </Field>
          </TabsContent>
          <TabsContent value="mobile_app" className="grid gap-5 sm:grid-cols-2">
            <Field id="platform" label={t.platform}>
              <Choice name="platform" items={labels.platforms} defaultValue={listing?.platform} placeholder={t.choose} />
            </Field>
            <Field id="downloads" label={t.downloads} hint={t.optional}>
              <NumberInput name="downloads" value={listing?.downloads} />
            </Field>
            <Field id="app_store_url" label={t.appStore} hint={t.optional}>
              <Input id="app_store_url" name="app_store_url" type="url" placeholder="https://" defaultValue={listing?.app_store_url} />
            </Field>
            <Field id="play_store_url" label={t.playStore} hint={t.optional}>
              <Input id="play_store_url" name="play_store_url" type="url" placeholder="https://" defaultValue={listing?.play_store_url} />
            </Field>
          </TabsContent>
        </Tabs>
      </section>

      <section className="grid gap-5">
        <h2 className="text-xl font-bold">{t.about}</h2>
        <Field id="title" label={t.title}>
          <Input id="title" name="title" maxLength={120} placeholder={t.titlePlaceholder} defaultValue={listing?.title} required />
        </Field>
        <Field id="description" label={t.description} hint={t.descriptionHint}>
          <Textarea id="description" name="description" rows={7} maxLength={5000} defaultValue={listing?.description} className="min-h-40" required />
        </Field>
        <Field id="tech_stack" label={t.tech} hint={t.techHint}>
          <Input id="tech_stack" name="tech_stack" placeholder="Next.js, PostgreSQL" defaultValue={listing?.tech_stack.join(", ")} />
        </Field>
        <div className="grid justify-items-center gap-3 rounded-xl border border-dashed border-input px-6 py-8 text-center">
          <ImagePlusIcon className="size-6 text-muted-foreground" aria-hidden />
          <p>{t.images}</p>
          <Button type="button" variant="outline" disabled>{t.chooseImages}</Button>
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-3">
        <h2 className="text-xl font-bold sm:col-span-3">{t.money}</h2>
        <Field id="price" label={t.price}>
          <NumberInput name="price" value={listing?.price} />
        </Field>
        <Field id="currency" label={t.currency}>
          <Choice name="currency" items={labels.currencies} defaultValue={listing?.currency ?? "GEL"} />
        </Field>
        <Field id="monthly_revenue" label={t.revenue} hint={t.optional}>
          <NumberInput name="monthly_revenue" value={listing?.monthly_revenue} />
        </Field>
      </section>

      <div className="grid gap-4">
        <Button type="button" size="lg" disabled aria-describedby="form-note" className="sm:justify-self-start">
          {action}
        </Button>
        <ComingSoon id="form-note">{t.soon}</ComingSoon>
      </div>
    </form>
  );
}
