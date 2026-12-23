"use client";

import { ImagePlusIcon, XIcon } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/i18n/dictionaries/ka";
import { IMAGE_BUCKET, imageUrls, MAX_IMAGES } from "@/lib/images";
import { createClient } from "@/lib/supabase/client";

const MAX_SIDE = 1920;

/** Redraws the image as a smaller JPEG. This also removes hidden data such as the place a photo was taken. */
async function toJpeg(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser cannot draw images");
  // JPEG has no transparency; without this, transparent parts turn black.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The image could not be converted"))), "image/jpeg", 0.85),
  );
}

/** Straight to storage: a server action accepts only small requests. */
async function upload(file: File) {
  const supabase = createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data) throw new Error("Not signed in");
  const path = `${data.claims.sub}/${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage
    .from(IMAGE_BUCKET)
    // A path never gets another image, so browsers may keep it for a year.
    .upload(path, await toJpeg(file), { contentType: "image/jpeg", cacheControl: "31536000" });
  if (error) throw error;
  return path;
}

type Props = { defaultPaths?: string[]; busy: boolean; onBusyChange: (busy: boolean) => void; t: Dictionary["form"] };

/**
 * Uploads chosen images at once and sends their paths with the form as "image_paths".
 * shortcut: removed or never saved images stay in storage; delete them from the server when they take up much space.
 */
export function ImageUpload({ defaultPaths = [], busy, onBusyChange, t }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [paths, setPaths] = useState(defaultPaths);
  const [error, setError] = useState<"imagesFailed" | "imagesTooMany">();

  async function add(files: File[]) {
    const room = MAX_IMAGES - paths.length;
    onBusyChange(true);
    const results = await Promise.allSettled(files.slice(0, room).map(upload));
    const uploaded = results.flatMap((result) => (result.status === "fulfilled" ? [result.value] : []));
    for (const result of results) if (result.status === "rejected") console.error("Uploading an image failed:", result.reason);
    setPaths((current) => [...current, ...uploaded]);
    setError(uploaded.length < results.length ? "imagesFailed" : files.length > room ? "imagesTooMany" : undefined);
    onBusyChange(false);
  }

  return (
    <div className="grid gap-4 rounded-xl border border-dashed border-input px-6 py-8 text-center">
      {paths.map((path) => <input key={path} type="hidden" name="image_paths" value={path} />)}
      <div className="grid justify-items-center gap-3">
        <ImagePlusIcon className="size-6 text-muted-foreground" aria-hidden />
        <p id="images-hint">{t.images}</p>
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          hidden
          onChange={(event) => {
            const files = [...(event.target.files ?? [])];
            // Lets the same file be chosen again.
            event.target.value = "";
            if (files.length > 0) void add(files);
          }}
        />
        <Button
          type="button"
          variant="outline"
          disabled={busy || paths.length >= MAX_IMAGES}
          aria-describedby="images-hint"
          onClick={() => input.current?.click()}
        >
          {busy ? t.imagesUploading : t.chooseImages}
        </Button>
        {error && <p role="alert" className="text-sm text-destructive">{t[error]}</p>}
      </div>
      {paths.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {paths.map((path, index) => (
            <li key={path} className="relative aspect-8/5 overflow-hidden rounded-lg border bg-muted">
              {imageUrls([path]).map((url) => (
                <Image key={url} src={url} alt={`${t.image} ${index + 1}`} fill sizes="200px" className="object-cover object-left-top" />
              ))}
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="absolute top-1 right-1"
                aria-label={`${t.removeImage} ${index + 1}`}
                onClick={() => {
                  setPaths((current) => current.filter((item) => item !== path));
                  setError(undefined);
                }}
              >
                <XIcon />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
