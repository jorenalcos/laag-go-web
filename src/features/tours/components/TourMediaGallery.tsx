import { useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Trash2 } from "lucide-react";
import axios from "axios";

import { useAuthStore } from "../../auth/store/auth.store";
import { tourMediaApi } from "../api/tourMedia.api";
import { useAssociateTourMedia, useRemoveTourMedia, useReorderTourMedia, useTourMedia } from "../hooks/useTourMedia";
import type { MediaAsset } from "../types/tour.types";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

function mediaErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message ?? fallback;
  }
  return error instanceof Error ? error.message : fallback;
}

export default function TourMediaGallery({ tourId }: { tourId: string }) {
  const [uploaded, setUploaded] = useState<MediaAsset | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [removeMediaId, setRemoveMediaId] = useState<string | null>(null);
  const auth = useAuthStore((state) => state.user);
  const hasPermission = useAuthStore((state) => state.hasPermission);
  const canManage = hasPermission("tour:update");
  const hasAllScope = auth?.role?.dataScope === "ALL";
  const media = useTourMedia(tourId, hasAllScope);
  const associate = useAssociateTourMedia();
  const reorder = useReorderTourMedia();
  const remove = useRemoveTourMedia();

  async function associateUploaded(asset: MediaAsset) {
    setErrorMessage("");
    try {
      await associate.mutateAsync({ tourId, mediaId: asset.id });
      setUploaded(null);
      setSuccessMessage("Image uploaded and added to the tour gallery.");
    } catch (error) {
      setErrorMessage(mediaErrorMessage(error, "Upload succeeded, but the image could not be associated. Retry below."));
    }
  }

  async function handleFile(file?: File) {
    if (!file) return;
    setErrorMessage("");
    setSuccessMessage("");
    if (!allowedTypes.has(file.type)) {
      setErrorMessage("Choose a JPEG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setErrorMessage("Images must be 5 MB or smaller.");
      return;
    }
    setUploadProgress(0);
    setIsUploading(true);
    try {
      const asset = await tourMediaApi.upload(file, setUploadProgress);
      setUploaded(asset);
      await associateUploaded(asset);
    } catch (error) {
      setErrorMessage(mediaErrorMessage(error, "Unable to upload image."));
    } finally {
      setIsUploading(false);
    }
  }

  function handleReorder(index: number, direction: -1 | 1) {
    const items = media.data ?? [];
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= items.length) return;
    const reordered = [...items];
    [reordered[index], reordered[nextIndex]] = [reordered[nextIndex], reordered[index]];
    reorder.mutate({ tourId, mediaIds: reordered.map((item) => item.mediaId) });
  }

  function confirmRemove() {
    if (!removeMediaId) return;
    remove.mutate({ tourId, mediaId: removeMediaId }, {
      onSuccess: () => {
        setSuccessMessage("Image removed from this tour. The Cloudinary asset was kept.");
        setRemoveMediaId(null);
      },
      onError: (error) => setErrorMessage(mediaErrorMessage(error, "Unable to remove image association.")),
    });
  }

  if (!hasAllScope) {
    return <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Tour media is currently available to users with ALL data scope. Your account has ASSIGNED scope.</p>;
  }

  return (
    <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div><h2 className="text-lg font-semibold text-slate-900">Tour image gallery</h2><p className="mt-1 text-sm text-slate-500">Images follow their configured display order. Removing an image only removes its association with this tour.</p></div>

      {canManage && <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4"><label className={`inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white ${isUploading || associate.isPending ? "cursor-not-allowed opacity-60" : "cursor-pointer hover:bg-teal-800"}`}><ImagePlus size={17} />{isUploading ? "Uploading…" : associate.isPending ? "Associating…" : "Choose image"}<input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" disabled={isUploading || associate.isPending} onChange={(event) => { void handleFile(event.currentTarget.files?.[0]); event.currentTarget.value = ""; }} /></label><p className="mt-2 text-xs text-slate-500">JPEG, PNG, or WebP · up to 5 MB</p>{isUploading && <div className="mt-4" role="status" aria-live="polite"><div className="flex justify-between text-xs text-slate-600"><span>Uploading image</span><span>{uploadProgress}%</span></div><progress className="mt-1 h-2 w-full accent-teal-700" max={100} value={uploadProgress} /></div>}{uploaded && <div className="mt-4 flex flex-col gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 sm:flex-row sm:items-center"><img src={uploaded.secureUrl} alt="Uploaded image awaiting association" className="h-20 w-28 rounded-md object-cover" /><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-amber-900">Upload complete; not yet associated</p><p className="mt-1 break-all text-xs text-amber-800">Asset {uploaded.id}</p></div><button type="button" disabled={associate.isPending} onClick={() => void associateUploaded(uploaded)} className="rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm font-medium text-amber-900 disabled:opacity-50">{associate.isPending ? "Associating…" : "Retry association"}</button></div>}</div>}

      {errorMessage && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{errorMessage}</p>}
      {successMessage && <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{successMessage}</p>}
      {reorder.isError && <p role="alert" className="text-sm text-rose-700">{mediaErrorMessage(reorder.error, "Unable to update image order.")}</p>}
      {media.isLoading ? <div className="flex min-h-32 items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-teal-700" /></div>
        : media.isError ? <div className="py-5 text-center"><p className="text-sm text-red-700">{media.error instanceof Error ? media.error.message : "Unable to load tour images."}</p><button type="button" onClick={() => void media.refetch()} className="mt-3 rounded-lg border border-slate-200 px-3 py-2 text-sm">Try again</button></div>
          : media.data?.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{media.data.map((item, index) => <article key={item.id} className="overflow-hidden rounded-xl border border-slate-200"><a href={item.MediaAsset.secureUrl} target="_blank" rel="noreferrer" aria-label={`Open image ${index + 1} in a new tab`}><img src={item.MediaAsset.secureUrl} alt={`${item.MediaAsset.format.toUpperCase()} tour image ${index + 1}`} className="aspect-[4/3] w-full object-cover" /></a><div className="p-3"><p className="text-sm font-semibold text-slate-800">Image {index + 1}</p><p className="mt-1 text-xs text-slate-500">{item.MediaAsset.width} × {item.MediaAsset.height} · {(item.MediaAsset.bytes / 1024 / 1024).toFixed(2)} MB</p>{canManage && <div className="mt-3 flex flex-wrap gap-2"><button type="button" disabled={index === 0 || reorder.isPending} onClick={() => handleReorder(index, -1)} aria-label={`Move image ${index + 1} up`} className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-medium disabled:opacity-40"><ArrowUp size={14} /> Up</button><button type="button" disabled={index === media.data!.length - 1 || reorder.isPending} onClick={() => handleReorder(index, 1)} aria-label={`Move image ${index + 1} down`} className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-medium disabled:opacity-40"><ArrowDown size={14} /> Down</button><button type="button" onClick={() => setRemoveMediaId(item.mediaId)} disabled={remove.isPending} className="ml-auto inline-flex h-9 items-center gap-1 rounded-lg border border-rose-200 px-3 text-xs font-medium text-rose-700 disabled:opacity-40"><Trash2 size={14} /> Remove</button></div>}</div></article>)}</div>
            : <div className="rounded-lg bg-slate-50 p-8 text-center"><p className="font-medium text-slate-800">No images associated with this tour</p><p className="mt-1 text-sm text-slate-500">Upload an image to add the first gallery item.</p></div>}

      {removeMediaId && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4"><section role="alertdialog" aria-modal="true" aria-labelledby="remove-media-title" className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"><h3 id="remove-media-title" className="text-lg font-semibold text-slate-900">Remove image from this tour?</h3><p className="mt-2 text-sm text-slate-600">This removes the gallery association and compacts the image order. The Cloudinary asset stays in the media library.</p><div className="mt-6 flex justify-end gap-2"><button type="button" disabled={remove.isPending} onClick={() => setRemoveMediaId(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm">Keep image</button><button type="button" disabled={remove.isPending} onClick={confirmRemove} className="rounded-lg bg-rose-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{remove.isPending ? "Removing…" : "Remove association"}</button></div></section></div>}
    </section>
  );
}
