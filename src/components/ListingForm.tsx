"use client";

import { ImagePlusIcon } from "lucide-react";
import { startTransition, useActionState, useState } from "react";
import { saveListing } from "@/app/[lang]/dashboard/actions";
import { assetIcons } from "@/components/assetIcons";
import { ComingSoon } from "@/components/ComingSoon";
import { Field } from "@/components/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/ka";
import { ASSET_TYPES, type AssetType } from "@/lib/constants";
import type { SavedListing } from "@/lib/my-listings";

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

function NumberInput({ name, value, required }: { name: string; value?: number; required?: boolean }) {
  return (
    <Input id={name} name={name} type="number" min="0" max="9999999999" inputMode="numeric" defaultValue={value} required={required} />
  );
}

type Props = { listing?: SavedListing; locale: Locale; t: Dictionary["form"]; labels: Dictionary["labels"]; listingLabels: Dictionary["listing"] };

/** Adds a listing, or edits the one passed in. */
export function ListingForm({ listing, locale, t, labels, listingLabels }: Props) {
  const [state, save, pending] = useActionState(saveListing.bind(null, listing?.id), {});
  const [type, setType] = useState<AssetType>(listing?.asset_type ?? "website");
  // These types have their own hints and no revenue.
  const special = type === "website" || type === "mobile_app" ? undefined : type;
  const isDomain = type === "domain";

  return (
    <form
      className="grid gap-12"
      // Not "action": React would then empty the fields after a failed save.
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(() => save(form));
      }}
    >
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="asset_type" value={type} />
      <section>
        <h2 className="text-xl font-bold">{t.what}</h2>
        {/* The type cannot change once a listing exists. */}
        <Tabs value={type} onValueChange={setType} className="mt-4 gap-6">
          <TabsList className="w-full flex-wrap group-data-horizontal/tabs:h-auto">
            {ASSET_TYPES.map((item) => {
              const Icon = assetIcons[item];
              return (
                <TabsTrigger key={item} value={item} disabled={listing && listing.asset_type !== item} className="h-11 px-3">
                  <Icon />
                  {labels.types[item]}
                </TabsTrigger>
              );
            })}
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
              <Input id="hosting" name="hosting" maxLength={120} defaultValue={listing?.hosting} />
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
          <TabsContent value="domain" className="grid gap-5 sm:grid-cols-2">
            <Field id="title" label={t.domain} hint={t.domainHint}>
              <Input id="title" name="title" maxLength={120} placeholder={t.titlePlaceholders.domain} pattern="[^\s\/:@.]+(\.[^\s\/:@.]+)+" title={t.domainHint} autoCapitalize="none" spellCheck={false} defaultValue={listing?.title} required />
            </Field>
            <Field id="expires_on" label={listingLabels.expires}>
              <Input id="expires_on" name="expires_on" type="date" max="9999-12-31" defaultValue={listing?.expires_on} required />
            </Field>
            <Field id="registrar" label={listingLabels.registrar} hint={t.optional}>
              <Input id="registrar" name="registrar" maxLength={120} defaultValue={listing?.registrar} />
            </Field>
          </TabsContent>
          <TabsContent value="hosting">
            <Field id="live_url" label={t.companyUrl}>
              <Input id="live_url" name="live_url" type="url" placeholder="https://" defaultValue={listing?.live_url} required />
            </Field>
          </TabsContent>
          <TabsContent value="service">
            <Field id="live_url" label={t.ownUrl} hint={t.optional}>
              <Input id="live_url" name="live_url" type="url" placeholder="https://" defaultValue={listing?.live_url} />
            </Field>
          </TabsContent>
        </Tabs>
      </section>

      <section className="grid gap-5">
        <h2 className="text-xl font-bold">{t.about}</h2>
        {/* A domain is its own title, asked for above. */}
        {!isDomain && (
          <Field id="title" label={t.title}>
            <Input id="title" name="title" maxLength={120} placeholder={special ? t.titlePlaceholders[special] : t.titlePlaceholder} defaultValue={listing?.title} required />
          </Field>
        )}
        <Field id="description" label={t.description} hint={special ? t.descriptionHints[special] : t.descriptionHint}>
          <Textarea id="description" name="description" rows={7} maxLength={5000} defaultValue={listing?.description} className="min-h-40" required />
        </Field>
        {!isDomain && (
          <Field id="tech_stack" label={t.tech} hint={t.techHint}>
            <Input id="tech_stack" name="tech_stack" maxLength={500} placeholder="Next.js, PostgreSQL" defaultValue={listing?.tech_stack.join(", ")} />
          </Field>
        )}
        <div className="grid justify-items-center gap-3 rounded-xl border border-dashed border-input px-6 py-8 text-center">
          <ImagePlusIcon className="size-6 text-muted-foreground" aria-hidden />
          <p>{t.images}</p>
          <Button type="button" variant="outline" disabled aria-describedby="images-note">{t.chooseImages}</Button>
          <ComingSoon id="images-note">{t.imagesSoon}</ComingSoon>
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-3">
        <h2 className="text-xl font-bold sm:col-span-3">{t.money}</h2>
        <Field id="price" label={type === "hosting" ? t.priceMonthly : type === "service" ? t.priceFrom : t.price}>
          <NumberInput name="price" value={listing?.price} required />
        </Field>
        <Field id="currency" label={t.currency}>
          <Choice name="currency" items={labels.currencies} defaultValue={listing?.currency ?? "GEL"} />
        </Field>
        {!special && (
          <Field id="monthly_revenue" label={t.revenue} hint={t.optional}>
            <NumberInput name="monthly_revenue" value={listing?.monthly_revenue} />
          </Field>
        )}
      </section>

      <div className="grid gap-4">
        {state.error && (
          <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm leading-relaxed text-destructive">
            {t[state.error]}
          </p>
        )}
        <Button type="submit" size="lg" disabled={pending} className="sm:justify-self-start">
          {listing ? t.save : t.submit}
        </Button>
      </div>
    </form>
  );
}
