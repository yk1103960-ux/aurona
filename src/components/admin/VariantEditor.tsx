import * as React from "react";
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useBlocker } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useRealtime } from "@/hooks/useAdmin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Save,
  Plus,
  Archive,
  RotateCcw,
  Trash2,
  Users,
  Truck,
  SlidersHorizontal,
  Pencil,
  Image as ImageIcon,
  Copy,
  Eye,
  EyeOff,
  ExternalLink,
  ArrowLeft,
  ArrowRight,
  Upload,
  Star,
} from "lucide-react";
import {
  adminLoadVariantMatrix,
  adminSaveVariantMatrix,
  adminSaveBuyerVariantMatrix,
  adminSetPrimaryProductImage,
  adminSetProductVariantState,
  adminDeleteProductVariantPermanent,
} from "@/lib/catalog-admin.functions";
import { ProductImageManager } from "@/components/admin/ProductImageManager";
import { Textarea } from "@/components/ui/textarea";
import {
  combinationKey,
  combinationSummary,
  missingCombinations,
  parsePastedValues,
  PRODUCT_VARIATION_PRESETS,
} from "@/lib/variant-options";

import {
  newVariation,
  prepareVariationAxes,
  variationIssues,
  VARIATION_STEPS,
  type Variant,
  type Axis,
} from "@/lib/variant-workflow";
import { createProductOptionToken } from "@/lib/sku-generation";
import { BUYER_MOQ_FIELDS, buyerMoqPatch } from "@/lib/buyer-moq";
import { persistVariationPhotos, validateVariationPhoto, type VariationPhotoDraft } from "@/lib/variant-photo-drafts";

type Tab = "quick" | "options" | "customer" | "shipping";
type PriceSegment = "customer" | "retailer" | "distributor";

type PackageDimensionKey =
  | "pack_weight_g"
  | "pack_l"
  | "pack_w"
  | "pack_h"
  | "retailer_pack_weight_g"
  | "retailer_pack_l"
  | "retailer_pack_w"
  | "retailer_pack_h"
  | "distributor_pack_weight_g"
  | "distributor_pack_l"
  | "distributor_pack_w"
  | "distributor_pack_h";

const PACKAGE_DIMENSION_FIELDS: Array<{
  key: PackageDimensionKey;
  label: string;
  shortLabel: string;
  placeholder: string;
}> = [
  { key: "pack_weight_g", label: "Customer Weight (In Gms)", shortLabel: "Customer Wt", placeholder: "C Wt" },
  { key: "pack_l", label: "Customer Length (In cms)", shortLabel: "Customer L", placeholder: "C L" },
  { key: "pack_w", label: "Customer Width (In cms)", shortLabel: "Customer W", placeholder: "C W" },
  { key: "pack_h", label: "Customer Height (In cms)", shortLabel: "Customer H", placeholder: "C H" },
  { key: "retailer_pack_weight_g", label: "Retailer Weight (In Gms)", shortLabel: "Retailer Wt", placeholder: "R Wt" },
  { key: "retailer_pack_l", label: "Retailer Length (In cms)", shortLabel: "Retailer L", placeholder: "R L" },
  { key: "retailer_pack_w", label: "Retailer Width (In cms)", shortLabel: "Retailer W", placeholder: "R W" },
  { key: "retailer_pack_h", label: "Retailer Height (In cms)", shortLabel: "Retailer H", placeholder: "R H" },
  { key: "distributor_pack_weight_g", label: "Distributor Weight (In Gms)", shortLabel: "Distributor Wt", placeholder: "D Wt" },
  { key: "distributor_pack_l", label: "Distributor Length (In cms)", shortLabel: "Distributor L", placeholder: "D L" },
  { key: "distributor_pack_w", label: "Distributor Width (In cms)", shortLabel: "Distributor W", placeholder: "D W" },
  { key: "distributor_pack_h", label: "Distributor Height (In cms)", shortLabel: "Distributor H", placeholder: "D H" },
];

const toNumber = (value: string): number | null => (value === "" ? null : Number(value));

const money = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);

const discountAmount = (mrp: number | null, price: number | null) => {
  const m = Number(mrp ?? 0);
  const p = Number(price ?? 0);
  return Math.max(0, m - p);
};

const discountPercent = (mrp: number | null, price: number | null) => {
  const m = Number(mrp ?? 0);
  const p = Number(price ?? 0);

  if (m <= 0 || p >= m) return 0;

  return ((m - p) / m) * 100;
};

/** "Choose Options" order of the product being edited; names follow it exactly. */
const axisOrder: { keys: string[] } = { keys: [] };

const variantName = (row: Variant) => {
  if (row.attributes?.variant_label) return row.attributes.variant_label;
  const attrs = row.attributes ?? {};
  const ordered = axisOrder.keys.filter((key) => attrs[key]).map((key) => attrs[key]);
  const rest = Object.entries(attrs)
    .filter(([key, value]) => key !== "variant_label" && !axisOrder.keys.includes(key) && value)
    .map(([, value]) => value);
  const values = [...ordered, ...rest];
  return values.length ? values.join(" / ") : row.sku;
};

const savedOptionLabel = (key: string) =>
  PRODUCT_VARIATION_PRESETS.find(([presetKey]) => presetKey === key)?.[1] ??
  key.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

/** Fill option inputs only from persisted axes, attributes, or legacy family fields. */
const hydrateSavedAxes = (
  savedAxes: Axis[],
  savedVariants: Variant[],
  family: Record<string, unknown> | null,
): Axis[] => {
  const axes = new Map<string, Axis>();
  savedAxes.forEach((axis, index) => axes.set(axis.axis_key, {
    ...axis,
    label: axis.label?.trim() || savedOptionLabel(axis.axis_key),
    values: Array.isArray(axis.values) ? axis.values.map(String).filter((value) => value.trim()) : [],
    sort_order: axis.sort_order ?? index,
  }));
  // Saved axes define the current setup. Historical inactive variants must not
  // reintroduce values that the admin removed on a previous regeneration.
  const inferAxes = axes.size === 0;
  const emptySavedAxes = new Set(savedAxes.filter((axis) => !Array.isArray(axis.values) || !axis.values.some((value) => String(value).trim())).map((axis) => axis.axis_key));
  for (const variant of savedVariants) {
    if (!variant.is_active || variant.archived_at) continue;
    for (const [key, raw] of Object.entries(variant.attributes ?? {})) {
      const value = String(raw ?? "").trim();
      if (!value || key === "variant_label" || key.startsWith("__")) continue;
      if (!axes.has(key)) {
        if (!inferAxes) continue;
        axes.set(key, {
          id: `new-${key}`, axis_key: key, label: savedOptionLabel(key), values: [], sort_order: axes.size,
        });
      }
      const axis = axes.get(key)!;
      if ((inferAxes || emptySavedAxes.has(key)) && !axis.values.includes(value)) axis.values.push(value);
    }
  }
  if (!axes.size && family) {
    for (const [field, key] of [
      ["wattage", "wattage"], ["color_temp", "output_colour"],
      ["size", "size"], ["body_type", "body_type"],
    ] as const) {
      const values = parsePastedValues(String(family[field] ?? ""));
      if (values.length) axes.set(key, {
        id: `new-${key}`, axis_key: key, label: savedOptionLabel(key), values, sort_order: axes.size,
      });
    }
  }
  return [...axes.values()].sort((a, b) => a.sort_order - b.sort_order);
};

const normalizeOptionValue = (value: unknown) => String(value ?? "").trim().toLocaleLowerCase();

const variantCombinationKey = (row: Variant, axes: Axis[]) =>
  combinationKey(axes, row.attributes ?? {});

const variantMatchesCurrentAxes = (
  row: Variant,
  axes: Axis[],
  options: { includeArchived?: boolean } = {},
) => {
  if (row.archived_at && !options.includeArchived) return false;
  if (!axes.length) return true;

  const attrs = row.attributes ?? {};
  const axisKeys = new Set(axes.map((axis) => axis.axis_key));
  const variationKeys = Object.entries(attrs)
    .filter(
      ([key, value]) =>
        key !== "variant_label" &&
        !key.startsWith("__") &&
        normalizeOptionValue(value),
    )
    .map(([key]) => key);

  return (
    axes.every((axis) => {
      const wanted = new Set(axis.values.map(normalizeOptionValue));
      return wanted.has(normalizeOptionValue(attrs[axis.axis_key]));
    }) &&
    variationKeys.length === axes.length &&
    variationKeys.every((key) => axisKeys.has(key))
  );
};

/**
 * The current editable/sellable variation set is one canonical row per valid
 * Cartesian combination. Historical duplicates/stale rows remain in the DB
 * for order safety, but never count as current variants.
 */
const selectCurrentVariantRows = (rows: Variant[], axes: Axis[]) => {
  const byCombination = new Map<string, Variant>();
  for (const row of rows) {
    if (!variantMatchesCurrentAxes(row, axes)) continue;
    const key = variantCombinationKey(row, axes);
    const existing = byCombination.get(key);
    if (!existing) {
      byCombination.set(key, row);
      continue;
    }

    // Prefer the row that is already active; otherwise prefer a persisted row,
    // then keep the lower sort-order row for deterministic refresh behavior.
    const score = (item: Variant) =>
      (item.is_active ? 1000 : 0) +
      (!item.id.startsWith("new-") ? 100 : 0) -
      Number(item.sort_order ?? 0);

    if (score(row) > score(existing)) byCombination.set(key, row);
  }

  return Array.from(byCombination.values()).sort(
    (a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0),
  );
};

export function VariantEditor({
  productSku,
  productId,
  familyId,
  productSlug,
  onManageImages,
  initialTab = "options",
  customerPricingOnly = false,
  displayOnly,
  priceSegment,
  buyerWorkflow,
}: {
  productSku: string;
  productId: string;
  familyId?: string | null;
  productSlug?: string;
  onManageImages?: (sku: string) => void;
  initialTab?: Tab;
  customerPricingOnly?: boolean;
  displayOnly?: Exclude<Tab, "options">;
  priceSegment?: PriceSegment;
  buyerWorkflow?: PriceSegment;
}) {
  const [rows, setRows] = useState<Variant[]>([]);
  const rowsRef = useRef(rows);
  rowsRef.current = rows;
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<Tab>(
    displayOnly ?? (initialTab === "options" || initialTab === "quick" ? "quick" : initialTab),
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [axesDirty, setAxesDirty] = useState(false);
  const [axisRows, setAxisRows] = useState<Axis[]>([]);
  const [excluded, setExcluded] = useState<Record<string, string[]>>({});
  const [wizardStep, setWizardStep] = useState(0);
  const [copying, setCopying] = useState(false);
  const [photoDrafts, setPhotoDrafts] = useState<Record<string, VariationPhotoDraft[]>>({});
  const objectUrls = useRef(new Set<string>());
  const committedRows = useRef<Variant[]>([]);
  const photosPending = Object.values(photoDrafts).some((photos) => photos.length > 0);
  useEffect(() => {
    const urls = objectUrls.current;
    return () => {
      for (const url of urls) URL.revokeObjectURL(url);
    };
  }, []);

  const dirty = useRef(false);
  const qc = useQueryClient();
  const busy = saving || copying;
  useBlocker({
    shouldBlockFn: () =>
      (dirty.current || axesDirty || photosPending || busy) &&
      !window.confirm(
        busy
          ? "A save is in progress. Leave this page anyway?"
          : "Leave without saving your variation changes? Stay on this page to save them first.",
      ),
    enableBeforeUnload: () => dirty.current || axesDirty || photosPending || busy,
  });

  const q = useQuery({
    queryKey: ["admin-product-variants", familyId ?? null, productId, productSku, buyerWorkflow ?? "customer"],
    enabled: !!productSku || !!familyId,
    refetchOnWindowFocus: false,

    queryFn: async () => {
      const result = await adminLoadVariantMatrix({
        data: { familyId: familyId ?? null, productId, productSku, buyerType: buyerWorkflow ?? "customer" },
      });

      const variants = (result.variants ?? []).map((row: Partial<Variant>) => ({
        ...row,
        barcode: row.barcode ?? "",
        expected_stock: Number(row.stock ?? 0),
      })) as Variant[];
      const axes = buyerWorkflow === "retailer" || buyerWorkflow === "distributor"
        ? (result.axes ?? []) as Axis[]
        : hydrateSavedAxes((result.axes ?? []) as Axis[], variants,
            result.family as Record<string, unknown> | null);
      // A legacy product may have one SKU with values saved only on its family.
      // Prefill that one editor row when every saved option has one unambiguous value.
      const displayedVariants = variants.length === 1 && axes.every((axis) => axis.values.length === 1)
        ? variants.map((variant) => ({
            ...variant,
            attributes: {
              ...variant.attributes,
              ...Object.fromEntries(axes.filter((axis) => !variant.attributes?.[axis.axis_key])
                .map((axis) => [axis.axis_key, axis.values[0]])),
            },
          }))
        : variants;
      return { family: result.family, variants: displayedVariants, axes,
        allVariants: (result.allVariants ?? result.variants ?? []) as Variant[] };
    },
  });

  useRealtime(["product_variants"], () => {
    if (!dirty.current && !axesDirty && !photosPending && !busy) q.refetch();
  });

  const lastLoadedData = useRef<typeof q.data>(undefined);
  useEffect(() => {
    if (!q.data || q.data === lastLoadedData.current) return;
    lastLoadedData.current = q.data;
    if (q.data && !dirty.current) {
      setRows(q.data.variants);
      if (committedRows.current.length) {
        const mappings = committedRows.current.flatMap((old) => {
          const saved = q.data.variants.find((row) => row.sku.trim().toUpperCase() === old.sku.trim().toUpperCase());
          return saved && old.id !== saved.id ? [[old.id, saved.id] as const] : [];
        });
        setPhotoDrafts((current) => {
          const next = { ...current };
          for (const [from, to] of mappings)
            if (next[from]) {
              next[to] = next[from];
              delete next[from];
            }
          return next;
        });
        setEditingId((current) => mappings.find(([from]) => from === current)?.[1] ?? current);
        committedRows.current = [];
      }
    }
    if (q.data && !axesDirty) setAxisRows(q.data.axes);
  }, [q.data, axesDirty]);

  useEffect(() => {
    setTab(displayOnly ?? (initialTab === "options" || initialTab === "quick" ? "quick" : initialTab));
  }, [initialTab, displayOnly, buyerWorkflow]);

  const family = q.data?.family;
  const axes = axisRows;
  const currentRows = selectCurrentVariantRows(rows, axes);
  const archivedCurrentRows = rows.filter(
    (row) => Boolean(row.archived_at) && variantMatchesCurrentAxes(row, axes, { includeArchived: true }),
  );
  axisOrder.keys = axes.map((axis) => axis.axis_key);

  if (q.isLoading) {
    return (
      <div className="md:col-span-2 rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Loading product variations…
      </div>
    );
  }

  if (q.isError) {
    return (
      <div className="md:col-span-2 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
        <div className="font-semibold">Could not load product variations</div>
        <p className="mt-1">{q.error instanceof Error ? q.error.message : "Please retry."}</p>
        <Button className="mt-3" type="button" variant="outline" onClick={() => q.refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  if (!family) {
    return (
      <div className="md:col-span-2 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
        <div className="font-semibold">Variation family is not ready</div>
        <p className="mt-1">
          Save the main product first, then reopen Price & Stock for Customers. If it was already saved, apply the product-admin
          parity migration and retry.
        </p>
        <Button className="mt-3" type="button" variant="outline" onClick={() => q.refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  const updateRow = (id: string, patch: Partial<Variant>) => {
    if (busy) return;
    dirty.current = true;

    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  };

  const addRow = () => {
    if (busy) return;
    const draft = newVariation(family.id, productSku, q.data?.allVariants ?? rows);
    if (buyerWorkflow) {
      draft.available_customer = buyerWorkflow === "customer";
      draft.available_retailer = buyerWorkflow === "retailer";
      draft.available_distributor = buyerWorkflow === "distributor";
    }
    dirty.current = true;
    setRows([...rows, draft]);
    setWizardStep(0);
    setEditingId(draft.id);
  };

  const duplicateRow = async (source: Variant) => {
    if (busy) return;
    setCopying(true);
    try {
      let photos: VariationPhotoDraft[] = (photoDrafts[source.id] ?? []).map((photo) => ({
        id: crypto.randomUUID(),
        previewUrl: photo.previewUrl,
        file: photo.file,
        imageUrl: photo.imageUrl,
        altText: photo.altText,
        primary: photo.primary,
      }));
      if (!source.id.startsWith("new-")) {
        const result = await supabase
          .from("product_images")
          .select("image_url,alt_text,is_primary")
          .eq("family_id", family.id)
          .eq("variant_sku", source.sku)
          .order("sort_order");
        if (result.error) throw result.error;
        const persisted = (result.data ?? []).map((photo) => ({
          id: crypto.randomUUID(),
          previewUrl: photo.image_url,
          imageUrl: photo.image_url,
          altText: photo.alt_text ?? "",
          primary: photo.is_primary,
        }));
        photos = [
          ...persisted,
          ...photos.filter(
            (photo) =>
              !photoDrafts[source.id]?.find(
                (original) => original.previewUrl === photo.previewUrl && original.attached,
              ),
          ),
        ];
      }
      if (photos.length > 12)
        throw new Error("This variation has more than 12 images. Manage its images before duplicating it.");
      if (photos.length) {
        const primary = Math.max(
          0,
          photos.findIndex((photo) => photo.primary),
        );
        photos = photos.map((photo, index) => ({ ...photo, primary: index === primary }));
      }
      const draft = newVariation(family.id, productSku, q.data?.allVariants ?? rows, source);
      if (buyerWorkflow) {
        draft.available_customer = buyerWorkflow === "customer";
        draft.available_retailer = buyerWorkflow === "retailer";
        draft.available_distributor = buyerWorkflow === "distributor";
      }
      dirty.current = true;
      setRows([...rows, draft]);
      setPhotoDrafts((current) => ({ ...current, [draft.id]: photos }));
      setWizardStep(0);
      setEditingId(draft.id);
      toast.info(
        "Copy ready. Check its images, SKU, option values and prices. Stock is zero and the copy is inactive.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not prepare a complete copy. No variation was created.",
      );
    } finally {
      setCopying(false);
    }
  };

  const generateCombinations = (
    sourceAxes: Axis[],
    selectedCombinations?: Record<string, string>[],
  ) => {
    try {
      const sourceRows = rowsRef.current;
      const currentSourceRows = selectCurrentVariantRows(sourceRows, sourceAxes);
      const currentIds = new Set(currentSourceRows.map((row) => row.id));
      const allMissing = missingCombinations(sourceAxes, currentSourceRows);
      const selectedKeys = selectedCombinations
        ? new Set(selectedCombinations.map((attributes) => combinationKey(sourceAxes, attributes)))
        : null;
      const combinations = selectedKeys
        ? allMissing.filter((attributes) => selectedKeys.has(combinationKey(sourceAxes, attributes)))
        : allMissing;
      // Keep historical saved rows for orders and reactivation, but make stale
      // combinations inactive. Obsolete unsaved drafts have no history to keep.
      const synchronized = sourceRows
        .filter((row) => !row.id.startsWith("new-") || currentIds.has(row.id))
        .map((row) => currentIds.has(row.id) || !row.is_active ? row : { ...row, is_active: false });
      const deactivated = sourceRows.filter((row) =>
        !row.id.startsWith("new-") && row.is_active && !currentIds.has(row.id),
      ).length;
      if (!combinations.length && !deactivated && synchronized.length === sourceRows.length) {
        toast.info("All selected combinations already exist");
        return;
      }
      const usedSkus = new Set((q.data?.allVariants ?? sourceRows).map((row) => row.sku.trim().toUpperCase()));
      const template =
        currentSourceRows.find((row) => row.is_active) ??
        currentSourceRows.find((row) => !row.id.startsWith("new-")) ??
        sourceRows.find((row) => row.is_active) ??
        sourceRows[0];
      const added = combinations.map((attributes, index) => {
        const existing = q.data?.allVariants.find((row) =>
          !row.archived_at && variantMatchesCurrentAxes(row, sourceAxes) &&
          combinationKey(sourceAxes, row.attributes ?? {}) === combinationKey(sourceAxes, attributes));
        if (existing) return { ...existing, is_active: true };
        const suffix = sourceAxes.map((axis) => createProductOptionToken(attributes[axis.axis_key])).join("-");
        const base = `${productSku}-${suffix}`;
        let sku = base.slice(0, 120);
        let attempt = 2;
        while (usedSkus.has(sku.toUpperCase())) {
          const ending = `-${attempt++}`;
          sku = base.slice(0, 120 - ending.length) + ending;
        }
        usedSkus.add(sku.toUpperCase());
        return {
          id: `new-${crypto.randomUUID()}`,
          family_id: family.id,
          sku,
          barcode: "",
          attributes,
          mrp: template?.mrp ?? null,
          price: template?.price ?? null,
          discount_pct: template?.discount_pct ?? 0,
          retailer_price: template?.retailer_price ?? null,
          distributor_price: template?.distributor_price ?? null,
          retailer_mrp: template?.retailer_mrp ?? null,
          distributor_mrp: template?.distributor_mrp ?? null,
          moq: template?.moq ?? 1,
          retailer_moq: template?.retailer_moq ?? null,
          distributor_moq: template?.distributor_moq ?? null,
          stock: 0,
          pack_size: template?.pack_size ?? null,
          weight_g: template?.weight_g ?? null,
          dim_l: template?.dim_l ?? null,
          dim_w: template?.dim_w ?? null,
          dim_h: template?.dim_h ?? null,
          pack_weight_g: template?.pack_weight_g ?? null,
          pack_l: template?.pack_l ?? null,
          pack_w: template?.pack_w ?? null,
          pack_h: template?.pack_h ?? null,
          retailer_pack_weight_g: template?.retailer_pack_weight_g ?? template?.pack_weight_g ?? null,
          retailer_pack_l: template?.retailer_pack_l ?? template?.pack_l ?? null,
          retailer_pack_w: template?.retailer_pack_w ?? template?.pack_w ?? null,
          retailer_pack_h: template?.retailer_pack_h ?? template?.pack_h ?? null,
          distributor_pack_weight_g: template?.distributor_pack_weight_g ?? template?.pack_weight_g ?? null,
          distributor_pack_l: template?.distributor_pack_l ?? template?.pack_l ?? null,
          distributor_pack_w: template?.distributor_pack_w ?? template?.pack_w ?? null,
          distributor_pack_h: template?.distributor_pack_h ?? template?.pack_h ?? null,
          is_active: true,
          sort_order: synchronized.length + index,
          low_stock_threshold: 10,
          available_customer: buyerWorkflow ? buyerWorkflow === "customer" : template?.available_customer ?? true,
          available_retailer: buyerWorkflow ? buyerWorkflow === "retailer" : template?.available_retailer ?? true,
          available_distributor: buyerWorkflow ? buyerWorkflow === "distributor" : template?.available_distributor ?? true,
        } satisfies Variant;
      });
      // One row per saved variant id: re-picking an existing SKU reactivates the
      // row already in the list instead of adding a second copy that shares its id
      // (shared ids made one edit change every copy and broke the buyer save).
      const byId = new Map(synchronized.map((row) => [row.id, row] as const));
      for (const row of added) byId.set(row.id, byId.has(row.id) ? { ...byId.get(row.id)!, is_active: true } : row);
      const nextRows = [...byId.values()];
      rowsRef.current = nextRows;
      dirty.current = true;
      setRows(nextRows);
      toast.success(
        `${added.length} new variation${added.length === 1 ? "" : "s"} generated; ${deactivated} stale variation${deactivated === 1 ? "" : "s"} made inactive. Existing SKUs are unchanged.`,
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not generate variations");
    }
  };

  const removeRow = (row: Variant) => {
    if (!confirm(`Archive variant ${row.sku}? Existing orders will keep their SKU snapshot.`)) return;
    dirty.current = true;
    if (row.id.startsWith("new-")) {
      setRows((current) => current.filter((item) => item.id !== row.id));
      setPhotoDrafts((current) => {
        const next = { ...current };
        delete next[row.id];
        return next;
      });
    } else {
      updateRow(row.id, { is_active: false });
    }
    toast.success("Variant marked inactive. Save variants to apply.");
  };

  const archiveVariant = async (row: Variant) => {
    if (busy) return;
    if (buyerWorkflow === "retailer" || buyerWorkflow === "distributor") {
      if (!confirm(`Archive ${row.sku} for ${buyerWorkflow}s? It stays in the list as inactive and can be switched back on anytime.`)) return;
      updateRow(row.id, { is_active: false });
      toast.success(`${row.sku} archived for ${buyerWorkflow}s. Click Save to apply.`);
      return;
    }
    if (row.id.startsWith("new-")) {
      removeRow(row);
      return;
    }
    if (!confirm(`Archive variant ${row.sku}? It can be restored later.`)) return;
    setSaving(true);
    try {
      await adminSetProductVariantState({ data: { variantId: row.id, action: "archive" } });
      dirty.current = false;
      await q.refetch();
      await qc.invalidateQueries({ queryKey: ["admin-product-master"] });
      await qc.invalidateQueries({ queryKey: ["bulk-photo-targets"] });
      toast.success(`Variant ${row.sku} archived.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not archive variant");
    } finally {
      setSaving(false);
    }
  };

  const restoreVariant = async (row: Variant) => {
    if (busy || row.id.startsWith("new-")) return;
    setSaving(true);
    try {
      await adminSetProductVariantState({ data: { variantId: row.id, action: "restore" } });
      dirty.current = false;
      await q.refetch();
      await qc.invalidateQueries({ queryKey: ["admin-product-master"] });
      await qc.invalidateQueries({ queryKey: ["bulk-photo-targets"] });
      toast.success(`Variant ${row.sku} restored.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not restore variant");
    } finally {
      setSaving(false);
    }
  };

  const deleteVariantPermanently = async (row: Variant) => {
    if (buyerWorkflow === "retailer" || buyerWorkflow === "distributor") {
      if (!confirm(`Remove ${row.sku} from ${buyerWorkflow} variations? The shared SKU will not be deleted.`)) return;
      dirty.current = true;
      setRows((current) => current.filter((item) => item.id !== row.id));
      setEditingId((current) => current === row.id ? null : current);
      return;
    }
    if (busy || !confirm(`Permanently delete variant ${row.sku}? This cannot be restored.`)) return;
    if (row.id.startsWith("new-")) {
      dirty.current = true;
      setRows((current) => current.filter((item) => item.id !== row.id));
      setPhotoDrafts((current) => {
        const next = { ...current };
        delete next[row.id];
        return next;
      });
      setEditingId((current) => (current === row.id ? null : current));
      return;
    }
    const hadUnsavedChanges = dirty.current || axesDirty || photosPending;
    setSaving(true);
    try {
      await adminDeleteProductVariantPermanent({ data: { variantId: row.id, fromVariationEditor: true } });
      setRows((current) => current.filter((item) => item.id !== row.id));
      setPhotoDrafts((current) => {
        const next = { ...current };
        delete next[row.id];
        return next;
      });
      setEditingId((current) => (current === row.id ? null : current));
      dirty.current = hadUnsavedChanges;
      await q.refetch();
      await qc.invalidateQueries({ queryKey: ["admin-product-master"] });
      await qc.invalidateQueries({ queryKey: ["bulk-photo-targets"] });
      toast.success(`Variant ${row.sku} permanently deleted.`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not permanently delete variant");
    } finally {
      setSaving(false);
    }
  };

  const saveMatrix = async (): Promise<Variant[] | null> => {
    if (busy) return null;
    let cleaned: Axis[];
    let synchronizedRows: Variant[];
    let currentRowsForSave: Variant[];
    try {
      // The editable/sellable matrix is defined only by the CURRENT option axes/values.
      // Historical rows stay in the database for order/history safety, but they must be
      // inactive and must never block validation or count as part of the current setup.
      const preliminaryCurrent = selectCurrentVariantRows(rows, axisRows);
      const preliminaryIds = new Set(preliminaryCurrent.map((row) => row.id));
      const rowsWithStaleInactive = rows.map((row) =>
        preliminaryIds.has(row.id) ? row : { ...row, is_active: false },
      );

      cleaned = prepareVariationAxes(axisRows, q.data?.axes ?? [], rowsWithStaleInactive);
      currentRowsForSave = selectCurrentVariantRows(rowsWithStaleInactive, cleaned);
      const currentIds = new Set(currentRowsForSave.map((row) => row.id));
      synchronizedRows = rowsWithStaleInactive.map((row) =>
        currentIds.has(row.id) ? row : { ...row, is_active: false },
      );

      if (!currentRowsForSave.length && buyerWorkflow !== "retailer" && buyerWorkflow !== "distributor") {
        throw new Error("Generate at least one valid variation for the currently selected option values.");
      }

      for (const row of currentRowsForSave) {
        const buyerScoped = buyerWorkflow === "retailer" || buyerWorkflow === "distributor";
        const issues = variationIssues(buyerScoped ? { ...row, is_active: false } : row, currentRowsForSave, cleaned);
        if (issues.length) throw new Error(`${row.sku || "Variation"}: ${issues[0]}`);
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Review your variation details.");
      return null;
    }
    // Archived variants are managed by the explicit Restore/Delete lifecycle.
    // Submitting them to admin_save_variant_matrix_v3 would fail because that
    // routine intentionally accepts only non-archived rows.
    const snapshot = (buyerWorkflow === "retailer" || buyerWorkflow === "distributor"
      ? currentRowsForSave : synchronizedRows).filter((row) => !row.archived_at);
    const pending = photoDrafts;
    setSaving(true);
    let committed = false;
    try {
      const savePayload = {
        familyId: family.id,
        axes: cleaned,
        variants: snapshot.map((row) => ({
          ...row,
          id: row.id.startsWith("new-") ? undefined : row.id,
          sku: row.sku.trim(),
          discount_pct: priceSegment === "retailer" || priceSegment === "distributor"
            ? row.discount_pct
            : discountPercent(row.mrp, row.price),
          low_stock_threshold: row.low_stock_threshold ?? 10,
        })),
      };
      if (buyerWorkflow === "retailer" || buyerWorkflow === "distributor") {
        await adminSaveBuyerVariantMatrix({ data: { ...savePayload, buyerType: buyerWorkflow } });
      } else await adminSaveVariantMatrix({
        data: {
          ...savePayload,
        },
      });
      committed = true;
      committedRows.current = snapshot;
      dirty.current = false;
      setAxesDirty(false);
      const refreshed = await q.refetch();
      if (refreshed.error || !refreshed.data?.family)
        throw new Error(
          "The save succeeded, but the refreshed variations could not be loaded. Retry loading before saving again.",
        );
      const saved = refreshed.data.variants;
      setRows(saved);
      setAxisRows(refreshed.data.axes);
      setExcluded((current) => {
        const next: Record<string, string[]> = {};
        for (const axis of cleaned) {
          const updated = refreshed.data?.axes.find((item) => item.axis_key === axis.axis_key);
          if (updated && current[axis.id]) next[updated.id] = current[axis.id];
        }
        return next;
      });
      for (const [draftId, photos] of Object.entries(pending)) {
        if (!photos.length) continue;
        const original = snapshot.find((row) => row.id === draftId);
        const target = saved.find(
          (row) =>
            row.id === draftId || (original && row.sku.trim().toUpperCase() === original.sku.trim().toUpperCase()),
        );
        if (!target) throw new Error("A saved SKU could not be matched to its pending photos. Reload before retrying.");
        const existing = await supabase
          .from("product_images")
          .select("id")
          .eq("family_id", family.id)
          .eq("variant_sku", target.sku);
        if (existing.error) throw existing.error;
        photos.forEach((photo, index) => {
          photo.sortOrder ??= (existing.data?.length ?? 0) + index;
        });
        await persistVariationPhotos(photos, {
          upload: async (photo) => {
            if (!photo.file) throw new Error("Choose this image again.");
            validateVariationPhoto(photo.file);
            const ext = (
              {
                "image/jpeg": "jpg",
                "image/png": "png",
                "image/webp": "webp",
                "image/gif": "gif",
                "image/avif": "avif",
              } as Record<string, string>
            )[photo.file.type];
            const path = `products/${family.id}/${crypto.randomUUID()}.${ext}`;
            const uploaded = await supabase.storage
              .from("media")
              .upload(path, photo.file, { cacheControl: "31536000", upsert: false });
            if (uploaded.error) throw uploaded.error;
            return `/api/public/product-image/${path}`;
          },
          attach: async (photo, url) => {
            const result = await supabase.from("product_images").upsert(
              {
                id: photo.id,
                family_id: family.id,
                product_id: null,
                variant_sku: target.sku,
                image_url: url,
                alt_text: photo.altText || null,
                sort_order: photo.sortOrder ?? 0,
                is_primary: false,
              },
              { onConflict: "id" },
            );
            if (result.error) throw result.error;
          },
          makePrimary: async (imageId) => {
            await adminSetPrimaryProductImage({ data: { imageId } });
          },
        });
        setPhotoDrafts((current) => {
          const next = { ...current };
          delete next[draftId];
          delete next[target.id];
          return next;
        });
      }
      toast.success("Options, variations and selected images saved.");
      return saved;
    } catch (error) {
      if (committed)
        toast.error(
          `Variation details saved; photo upload or refresh needs attention. ${error instanceof Error ? error.message : "Retry without creating another variation."}`,
        );
      else toast.error(error instanceof Error ? error.message : "Could not save variations.");
      return null;
    } finally {
      for (const key of [
        "admin-product-variants",
        "admin-product-images",
        "admin-inventory",
        "admin-product-master",
        "admin-products",
        "admin-product",
        "admin-dashboard",
        "product-images",
        "products",
        "families-page",
        "product",
        "family",
        "family-products",
        "browse-products",
        "search-suggest",
        "bulk-photo-targets",
      ])
        void qc.invalidateQueries({
          queryKey: [key],
          refetchType: key === "admin-product-variants" ? "none" : "active",
        });
      setSaving(false);
      setPhotoDrafts((current) => ({ ...current }));
    }
  };
  const saveAll = async () => Boolean(await saveMatrix());
  const saveAxes = async (generate: boolean, selectedCombinations?: Record<string, string>[]) => {
    let generationAxes: Axis[];
    let cleaned: Axis[];
    try {
      const validated = prepareVariationAxes(axisRows, [], []);
      generationAxes = validated.map((axis) => ({
        ...axis,
        values: axis.values.filter((value) => !(excluded[axis.id] ?? []).includes(value)),
      }));
      if (generate) missingCombinations(generationAxes, []);
      const currentIds = new Set(selectCurrentVariantRows(rowsRef.current, generationAxes).map((row) => row.id));
      const safelyInactive = rowsRef.current.map((row) =>
        currentIds.has(row.id) || !row.is_active ? row : { ...row, is_active: false },
      );
      cleaned = prepareVariationAxes(validated, q.data?.axes ?? [], safelyInactive);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Review the options.");
      return;
    }
    // Regeneration changes the local matrix in place; saving persists one
    // synchronized shared SKU set for every buyer channel.
    if (generate) {
      setAxisRows(cleaned);
      setAxesDirty(true);
      generateCombinations(generationAxes, selectedCombinations);
      return;
    }

    if (editingId) {
      setAxisRows(cleaned);
      setAxesDirty(true);
      toast.info("Options saved in this draft. Continue editing; Review & save writes the changes.");
      return;
    }

    await saveMatrix();
  };
  const optionsEditor = (
    <AxisEditor
      rows={axisRows}
      variants={rows}
      saving={busy}
      saveAxes={saveAxes}
      setRows={(next) => {
        setAxisRows(next);
        setAxesDirty(true);
      }}
      setVariants={setRows}
      excluded={excluded}
      setExcluded={setExcluded}
      draftOnly={Boolean(editingId)}
    />
  );

  const workflowLabel =
    buyerWorkflow === "retailer"
      ? "Retailer"
      : buyerWorkflow === "distributor"
        ? "Distributor"
        : buyerWorkflow === "customer"
          ? "Customer"
          : null;

  const sectionTitle =
    workflowLabel
      ? `Price & Stock for ${workflowLabel === "Customer" ? "Customers" : workflowLabel}`
      : displayOnly === "quick"
        ? "Options & Variations"
        : displayOnly === "shipping"
          ? "Weight & Dimensions"
          : priceSegment === "retailer"
            ? "Retailer Price & Stock"
            : priceSegment === "distributor"
              ? "Distributor Price & Stock"
              : priceSegment === "customer"
                ? "Customer Price & Stock"
                : "Product Variations";

  const sectionDescription =
    workflowLabel
      ? `Create or edit shared variations, enter ${workflowLabel.toLowerCase()} price and stock, then add weight and dimensions.`
      : displayOnly === "quick"
        ? "Create, edit or archive variation combinations and their shared SKUs."
        : displayOnly === "shipping"
          ? "Edit only single-unit and package weight and dimensions for each shared SKU."
          : priceSegment
            ? `Edit only ${priceSegment} pricing. Variations and dimensions stay in Price & Stock for Customers.`
            : "Manage options, pricing, stock, pack size and weight & dimensions for every SKU.";

  const saveActionLabel =
    workflowLabel
      ? `Save ${workflowLabel} Product Setup`
      : displayOnly === "quick"
        ? "Save Variations"
        : displayOnly === "shipping"
          ? "Save Weight & Dimensions"
          : priceSegment === "retailer"
            ? "Save Retailer Pricing"
            : priceSegment === "distributor"
              ? "Save Distributor Pricing"
              : priceSegment === "customer"
                ? "Save Customer Pricing"
                : "Save All Variant Changes";

  return (
    <fieldset
      disabled={busy}
      className="md:col-span-2 min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white"
    >
      <div className="border-b border-slate-200 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold uppercase tracking-wider text-slate-600">{sectionTitle}</div>

            <div className="mt-1 text-xs text-slate-500">{sectionDescription}</div>
          </div>

          <div className="flex gap-2">
            {(!displayOnly || displayOnly === "quick") && (
              <Button size="sm" variant="outline" type="button" onClick={addRow}>
                <Plus className="mr-1 h-4 w-4" />
                Add Variation
              </Button>
            )}

            <Button size="sm" type="button" onClick={saveAll} disabled={busy || (currentRows.length === 0 && buyerWorkflow !== "retailer" && buyerWorkflow !== "distributor")}>
              <Save className="mr-1 h-4 w-4" />
              {saving ? "Saving…" : saveActionLabel}
            </Button>
          </div>
        </div>
      </div>

      {!displayOnly && (
        <div className="overflow-x-auto border-b border-slate-200">
          <div className="flex min-w-max gap-1 p-2">
            {!customerPricingOnly && (
              <TabButton
                active={tab === "quick"}
                onClick={() => setTab("quick")}
                icon={<SlidersHorizontal className="h-4 w-4" />}
              >
                {buyerWorkflow ? "1. Create Product Variations" : "Options & Variants"}
              </TabButton>
            )}

            <TabButton
              active={tab === "customer"}
              onClick={() => setTab("customer")}
              icon={<Users className="h-4 w-4" />}
            >
              {buyerWorkflow ? "2. Price & Stock" : "Customer Price & Stock"}
            </TabButton>

            <TabButton active={tab === "shipping"} onClick={() => setTab("shipping")} icon={<Truck className="h-4 w-4" />}>
              {buyerWorkflow ? "3. Weight & Dimensions" : "Weight & Dimensions"}
            </TabButton>
          </div>
        </div>
      )}

      {(dirty.current || axesDirty || photosPending) && (
        <div role="status" className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Unsaved changes. Save All Variant Changes saves shared options, SKU details and selected images together.
          Switching pricing tabs keeps your edits.
        </div>
      )}

      <div className="p-4">
        <div hidden={tab !== "quick"}>
          <QuickVariantsTab
            rows={currentRows}
            buyerScoped={buyerWorkflow === "retailer" || buyerWorkflow === "distributor"}
            archivedRows={archivedCurrentRows}
            axes={axes}
            productSlug={productSlug}
            busy={busy}
            updateRow={updateRow}
            duplicateRow={duplicateRow}
            archiveVariant={archiveVariant}
            restoreVariant={restoreVariant}
            deleteVariantPermanently={deleteVariantPermanently}
            editRow={(row) => {
              setWizardStep(0);
              setEditingId(row.id);
            }}
            optionsEditor={tab === "quick" && !editingId ? optionsEditor : null}
          />
        </div>

        {tab === "customer" && (
          <CustomerTab
            rows={currentRows}
            updateRow={updateRow}
            editRow={(row) => {
              setWizardStep(0);
              setEditingId(row.id);
            }}
            removeRow={deleteVariantPermanently}
            initialSegment={priceSegment ?? "customer"}
            lockSegment={Boolean(priceSegment)}
          />
        )}

        {tab === "shipping" && (
          <ShippingTab rows={currentRows} updateRow={updateRow} initialScope={buyerWorkflow ?? "customer"} />
        )}
      </div>

      <div className="flex justify-end border-t border-slate-200 bg-slate-50 p-4">
        <Button type="button" onClick={saveAll} disabled={busy || (currentRows.length === 0 && buyerWorkflow !== "retailer" && buyerWorkflow !== "distributor")}>
          <Save className="mr-2 h-4 w-4" />
          {saving ? "Saving…" : saveActionLabel}
        </Button>
      </div>

      <VariantEditDialog
        row={rows.find((row) => row.id === editingId) ?? null}
        axes={axes}
        open={Boolean(editingId)}
        saving={busy}
        step={wizardStep}
        setStep={setWizardStep}
        rows={rows}
        optionsEditor={editingId ? optionsEditor : null}
        photos={editingId ? (photoDrafts[editingId] ?? []) : []}
        setPhotos={(photos) => {
          if (editingId) setPhotoDrafts((current) => ({ ...current, [editingId]: photos }));
        }}
        registerPreview={(file) => {
          const url = URL.createObjectURL(file);
          objectUrls.current.add(url);
          return url;
        }}
        productSku={productSku}
        productId={productId}
        duplicateRow={duplicateRow}
        onOpenChange={(open) => !open && setEditingId(null)}
        updateRow={updateRow}
        save={async () => {
          if (await saveAll()) setEditingId(null);
        }}
        manageImages={onManageImages}
      />
    </fieldset>
  );
}

function QuickVariantsTab({
  rows,
  buyerScoped,
  archivedRows,
  axes,
  productSlug,
  busy,
  updateRow,
  duplicateRow,
  archiveVariant,
  restoreVariant,
  deleteVariantPermanently,
  editRow,
  optionsEditor,
}: {
  rows: Variant[];
  buyerScoped: boolean;
  archivedRows: Variant[];
  axes: Axis[];
  productSlug?: string;
  busy: boolean;
  updateRow: (id: string, patch: Partial<Variant>) => void;
  duplicateRow: (row: Variant) => void;
  archiveVariant: (row: Variant) => void;
  restoreVariant: (row: Variant) => void;
  deleteVariantPermanently: (row: Variant) => void;
  editRow: (row: Variant) => void;
  optionsEditor: React.ReactNode;
}) {
  // Buyer screens archive per buyer (inactive); those rows live in the Archive box.
  const currentRows = buyerScoped ? rows.filter((row) => row.is_active) : rows;
  const boxRows = buyerScoped ? [...rows.filter((row) => !row.is_active), ...archivedRows] : archivedRows;
  const restoreFromBox = (row: Variant) =>
    buyerScoped && !row.archived_at ? updateRow(row.id, { is_active: true }) : restoreVariant(row);

  return (
    <div className="space-y-5">
      {optionsEditor}

      <div>
        <h3 className="text-lg font-semibold">Variants · {currentRows.length}</h3>
        <p className="text-xs text-slate-500">
          Showing only variants that match the current selected option values. Historical variants stay preserved separately.
          Use Edit to change variation details; pricing and stock are managed only in Step 2.
        </p>
      </div>

      {currentRows.length === 0 ? (
        <EmptyVariants />
      ) : (
        <div className="scrollbar-visible max-h-[70vh] overflow-auto overscroll-contain rounded-xl border border-slate-200" tabIndex={0} role="region" aria-label="Variants table">
          <table className="w-full min-w-[1040px] border-collapse text-sm">
            <thead className="sticky top-0 z-30 bg-white shadow-sm">
              <tr className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <Th>Variation</Th>
                <Th>Generated SKU</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </tr>
            </thead>

            <tbody>
              {currentRows.map((row) => (
                <tr key={row.id} className="border-t border-slate-200">
                  <Td>
                    <VariantIdentity row={row} />
                  </Td>

                  <Td>
                    <div className="min-w-[180px] break-all font-mono text-xs font-medium text-slate-700">
                      {row.sku}
                    </div>
                  </Td>


                  <Td>
                    <div className="flex min-w-[110px] items-center gap-2">
                      {!row.archived_at && (
                        <Switch
                          checked={Boolean(row.is_active)}
                          onCheckedChange={(checked) => updateRow(row.id, { is_active: checked })}
                        />
                      )}
                      <span className="text-xs font-medium text-slate-600">
                        {row.archived_at ? "Archived" : row.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </Td>

                  <Td>
                    <div className="flex min-w-[430px] items-center gap-1">
                      {productSlug && (
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          asChild
                          title="View on storefront"
                          className="h-10 w-10 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <a href={`/products/${productSlug}`} target="_blank" rel="noreferrer" aria-label={`View ${row.sku} on storefront`}>
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </Button>
                      )}

                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() => editRow(row)}
                        title="Edit variation"
                        aria-label={`Edit variation ${row.sku}`}
                        className="h-10 w-10 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>

                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() => duplicateRow(row)}
                        title="Copy variation"
                        aria-label={`Copy variation ${row.sku}`}
                        className="h-10 w-10 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>

                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() => updateRow(row.id, { is_active: !row.is_active })}
                        disabled={Boolean(row.archived_at)}
                        title={row.is_active ? "Set variation inactive" : "Set variation active"}
                        aria-label={`${row.is_active ? "Set inactive" : "Set active"} variation ${row.sku}`}
                        className="h-10 w-10 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      >
                        {row.is_active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>

                      {row.archived_at ? (
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={busy}
                          onClick={() => restoreVariant(row)}
                          title="Restore archived variant"
                          aria-label={`Restore variant ${row.sku}`}
                          className="h-10 w-10 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <RotateCcw className="h-4 w-4" />
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={busy || (buyerScoped && !row.is_active)}
                          onClick={() => archiveVariant(row)}
                          title="Archive variant (can be restored)"
                          aria-label={`Archive variant ${row.sku}`}
                          className="h-10 w-10 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Archive className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        type="button"
                        size="icon"
                        variant="destructive"
                        disabled={busy}
                        onClick={() => deleteVariantPermanently(row)}
                        title={buyerScoped ? "Remove from this buyer setup; shared SKU is preserved" : "Delete variation permanently"}
                        aria-label={`${buyerScoped ? "Remove variation" : "Delete variation permanently"} ${row.sku}`}
                        className="h-10 w-10 rounded-xl bg-red-600 text-white shadow-sm hover:bg-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>

                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(
        <details open className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <summary className="cursor-pointer text-sm font-semibold text-slate-700">
            Archive box · {boxRows.length}
          </summary>
          <div className="mt-3 space-y-2">
            {boxRows.length === 0 && (
              <p className="text-xs text-slate-500">No archived variations. Use the archive button on a row to move it here.</p>
            )}
            {boxRows.map((row) => (
              <div
                key={row.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-3"
              >
                <div>
                  <div className="font-medium text-slate-900">{variantName(row)}</div>
                  <div className="mt-0.5 font-mono text-xs text-slate-500">{row.sku}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => restoreFromBox(row)}
                  >
                    <RotateCcw className="mr-1 h-4 w-4" />
                    Restore
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    disabled={busy}
                    onClick={() => deleteVariantPermanently(row)}
                  >
                    <Trash2 className="mr-1 h-4 w-4" />
                    Delete Permanently
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}


function OptionsTab({
  axes,
  rows,
  updateRow,
  removeRow,
  editRow,
  duplicateRow,
  manageImages,
  optionsEditor,
}: {
  axes: Axis[];
  rows: Variant[];
  updateRow: (id: string, patch: Partial<Variant>) => void;
  removeRow: (row: Variant) => void;
  editRow: (row: Variant) => void;
  duplicateRow: (row: Variant) => void;
  manageImages?: (sku: string) => void;
  optionsEditor: React.ReactNode;
}) {
  return (
    <div className="space-y-5">
      {optionsEditor}
      <h3 className="text-lg font-semibold">All Variants · {rows.length}</h3>
      <VariantBulkEditor rows={rows} updateRow={updateRow} />
      {rows.length === 0 ? (
        <EmptyVariants />
      ) : (
        <div className="space-y-3">
          {rows.map((row, index) => (
            <VariantFullCard
              key={row.id}
              row={row}
              number={index + 1}
              axes={axes}
              updateRow={updateRow}
              removeRow={removeRow}
              editRow={editRow}
              duplicateRow={duplicateRow}
              manageImages={manageImages}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function VariantBulkEditor({
  rows,
  updateRow,
}: {
  rows: Variant[];
  updateRow: (id: string, patch: Partial<Variant>) => void;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [field, setField] = useState("price");
  const [value, setValue] = useState("");
  const fields = {
    price: "Customer price",
    mrp: "MRP",
    weight_g: "Weight (g)",
    dim_l: "Length (cm)",
    dim_w: "Width (cm)",
    dim_h: "Height (cm)",
    pack_weight_g: "Package weight (g)",
    pack_l: "Package length (cm)",
    pack_w: "Package width (cm)",
    pack_h: "Package height (cm)",
    retailer_pack_weight_g: "Retailer package weight (g)",
    retailer_pack_l: "Retailer package length (cm)",
    retailer_pack_w: "Retailer package width (cm)",
    retailer_pack_h: "Retailer package height (cm)",
    distributor_pack_weight_g: "Distributor package weight (g)",
    distributor_pack_l: "Distributor package length (cm)",
    distributor_pack_w: "Distributor package width (cm)",
    distributor_pack_h: "Distributor package height (cm)",
    pack_size: "Pack size",
    low_stock_threshold: "Low-stock threshold",
    is_active: "Active status",
  };
  const targets = rows.filter((row) => selected.includes(row.id));
  const apply = () => {
    const parsed = Number(value);
    if (
      value === "" ||
      !Number.isFinite(parsed) ||
      parsed < 0 ||
      (field === "pack_size" && (!Number.isInteger(parsed) || parsed < 1)) ||
      (field === "low_stock_threshold" && !Number.isInteger(parsed))
    ) {
      toast.error("Enter a valid non-negative value (pack size must be a positive integer)");
      return;
    }
    if (
      !confirm(
        `Stage ${fields[field as keyof typeof fields]} for ${targets.length} selected variants? Save Variants applies these changes.`,
      )
    )
      return;
    targets.forEach((row) => updateRow(row.id, { [field]: field === "is_active" ? parsed === 1 : parsed }));
    toast.success(`Updated ${targets.length} draft rows. Review and save variants.`);
  };
  return (
    <details className="rounded-xl border border-slate-200 p-4">
      <summary className="cursor-pointer font-semibold">Bulk edit selected variants</summary>
      <p className="my-3 text-sm text-slate-500">
        Changes are staged for selected SKUs only. Stock quantities use the dedicated inventory workflow.
      </p>
      <Button
        type="button"
        variant="outline"
        onClick={() => setSelected(targets.length === rows.length ? [] : rows.map((row) => row.id))}
      >
        Select / clear all
      </Button>
      <div className="my-3 grid max-h-48 gap-2 overflow-auto sm:grid-cols-2">
        {rows.map((row) => (
          <label key={row.id} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={selected.includes(row.id)}
              onChange={(event) =>
                setSelected((current) =>
                  event.target.checked ? [...current, row.id] : current.filter((id) => id !== row.id),
                )
              }
            />
            {row.sku} · {variantName(row)}
          </label>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="space-y-1 text-sm">
          Field
          <select
            className="block h-10 rounded-md border px-3"
            value={field}
            onChange={(event) => {
              setField(event.target.value);
              setValue("");
            }}
          >
            {Object.entries(fields).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          Value
          {field === "is_active" ? (
            <select
              className="block h-10 rounded-md border px-3"
              value={value}
              onChange={(event) => setValue(event.target.value)}
            >
              <option value="">Choose status</option>
              <option value="1">Active</option>
              <option value="0">Inactive</option>
            </select>
          ) : (
            <Input type="number" min="0" step="any" value={value} onChange={(event) => setValue(event.target.value)} />
          )}
        </label>
        <Button type="button" disabled={!targets.length || value === ""} onClick={apply}>
          Apply to {targets.length} selected
        </Button>
      </div>
    </details>
  );
}

function VariantFullCard({
  row,
  number,
  axes,
  updateRow,
  removeRow,
  editRow,
  duplicateRow,
  manageImages,
}: {
  row: Variant;
  number: number;
  axes: Axis[];
  updateRow: (id: string, patch: Partial<Variant>) => void;
  removeRow: (row: Variant) => void;
  editRow: (row: Variant) => void;
  duplicateRow: (row: Variant) => void;
  manageImages?: (sku: string) => void;
}) {
  const field = (key: keyof Variant, label: string, placeholder?: string) => (
    <label>
      <FieldTitle>{label}</FieldTitle>
      <NumberInput
        value={row[key] as number | null}
        placeholder={placeholder}
        onChange={(value) => updateRow(row.id, { [key]: value })}
      />
    </label>
  );

  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-sky-700">Variation {number}</div>
          <div className="mt-0.5 font-semibold text-slate-950">{variantName(row)}</div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <Switch
              checked={row.is_active !== false}
              onCheckedChange={(value) => updateRow(row.id, { is_active: value })}
            />
            Available
          </label>
          <Button type="button" size="sm" onClick={() => editRow(row)}>
            <Pencil className="h-4 w-4" /> Edit Variant
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={() => duplicateRow(row)}>
            <Copy className="h-4 w-4" /> Duplicate Variation
          </Button>
          {manageImages && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={row.id.startsWith("new-")}
              title={row.id.startsWith("new-") ? "Save this SKU before attaching images" : "Manage SKU images"}
              onClick={() => manageImages(row.sku)}
            >
              <ImageIcon className="h-4 w-4" /> Images
            </Button>
          )}
          <Button
            type="button"
            size="icon"
            variant="destructive"
            aria-label={`Remove ${row.sku}`}
            onClick={() => removeRow(row)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <div className="space-y-5 p-4">
        <VariantSection title="Name, options and SKU">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {axes.map((axis) => (
              <label key={axis.axis_key}>
                <FieldTitle>{axis.label}</FieldTitle>
                <select
                  className="mt-1 h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                  value={row.attributes?.[axis.axis_key] ?? ""}
                  onChange={(event) =>
                    updateRow(row.id, {
                      attributes: { ...row.attributes, [axis.axis_key]: event.target.value },
                    })
                  }
                >
                  <option value="">— Select —</option>
                  {axis.values.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            <label>
              <FieldTitle>SKU / Item Code</FieldTitle>
              <Input
                className="mt-1 font-mono"
                value={row.sku}
                readOnly={!row.id.startsWith("new-")}
                title={
                  row.id.startsWith("new-")
                    ? "Choose a unique SKU before saving"
                    : "Saved SKU codes are fixed to preserve order and image references"
                }
                onChange={(event) => updateRow(row.id, { sku: event.target.value })}
              />
            </label>
            <label>
              <FieldTitle>Barcode / GTIN</FieldTitle>
              <Input
                className="mt-1 font-mono"
                value={row.barcode ?? ""}
                placeholder="Optional barcode"
                onChange={(event) => updateRow(row.id, { barcode: event.target.value })}
              />
            </label>
          </div>
        </VariantSection>

        <VariantSection title="Prices">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {field("mrp", "MRP ₹")}
            {field("price", "Customer Price ₹")}
            <label>
              <FieldTitle>Tax / GST %</FieldTitle>
              <Input
                className="mt-1"
                type="number"
                min="0"
                max="100"
                step="0.01"
                value={row.attributes?.__tax_pct ?? ""}
                placeholder="e.g. 18"
                onChange={(event) =>
                  updateRow(row.id, {
                    attributes: { ...row.attributes, __tax_pct: event.target.value },
                  })
                }
              />
            </label>
          </div>
        </VariantSection>

        <VariantSection title="Order quantities and inventory">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            {field("moq", "Customer MOQ")}
            {field("pack_size", "Pieces / Pack")}
            {field("stock", "Stock")}
            {field("low_stock_threshold", "Low-stock Alert")}
          </div>
        </VariantSection>

        <div className="grid gap-4 xl:grid-cols-2">
          <VariantSection title="Single unit dimensions">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {field("weight_g", "Weight (g)")}
              {field("dim_l", "Length (cm)")}
              {field("dim_w", "Width (cm)")}
              {field("dim_h", "Height (cm)")}
            </div>
          </VariantSection>
          <VariantSection title="Package dimensions">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {field("pack_weight_g", "Customer weight (g)")}
              {field("pack_l", "Customer length (cm)")}
              {field("pack_w", "Customer width (cm)")}
              {field("pack_h", "Customer height (cm)")}
              {field("retailer_pack_weight_g", "Retailer weight (g)")}
              {field("retailer_pack_l", "Retailer length (cm)")}
              {field("retailer_pack_w", "Retailer width (cm)")}
              {field("retailer_pack_h", "Retailer height (cm)")}
              {field("distributor_pack_weight_g", "Distributor weight (g)")}
              {field("distributor_pack_l", "Distributor length (cm)")}
              {field("distributor_pack_w", "Distributor width (cm)")}
              {field("distributor_pack_h", "Distributor height (cm)")}
            </div>
          </VariantSection>
        </div>
      </div>
    </article>
  );
}

function VariantSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</h4>
      {children}
    </section>
  );
}

function VariantEditDialog({
  row,
  rows,
  axes,
  open,
  saving,
  step,
  setStep,
  onOpenChange,
  updateRow,
  save,
  optionsEditor,
  photos,
  setPhotos,
  registerPreview,
  productSku,
  productId,
  duplicateRow,
}: {
  row: Variant | null;
  rows: Variant[];
  axes: Axis[];
  open: boolean;
  saving: boolean;
  step: number;
  setStep: (step: number) => void;
  onOpenChange: (open: boolean) => void;
  updateRow: (id: string, patch: Partial<Variant>) => void;
  save: () => Promise<void>;
  optionsEditor: React.ReactNode;
  photos: VariationPhotoDraft[];
  setPhotos: (photos: VariationPhotoDraft[]) => void;
  registerPreview: (file: File) => string;
  productSku: string;
  productId: string;
  duplicateRow: (row: Variant) => void;
  manageImages?: (sku: string) => void;
}) {
  if (!row) return null;
  const isNew = row.id.startsWith("new-");
  const issues = variationIssues(row, rows, axes);
  const numberField = (key: keyof Variant, label: string, min = 0) => (
    <label className="block space-y-1 text-sm font-medium text-slate-700">
      {label}
      <Input
        type="number"
        min={min}
        step={
          [
            "stock",
            "low_stock_threshold",
            "sort_order",
            "moq",
            "retailer_moq",
            "distributor_moq",
            "pack_size",
          ].includes(key)
            ? "1"
            : "any"
        }
        value={(row[key] as number | null) ?? ""}
        onChange={(event) => updateRow(row.id, { [key]: toNumber(event.target.value) })}
      />
    </label>
  );
  const addPhotos = (files: FileList | null) => {
    if (!files?.length) return;
    try {
      if (photos.length + files.length > 12) throw new Error("Choose at most 12 images at a time.");
      const selected = Array.from(files);
      selected.forEach(validateVariationPhoto);
      setPhotos([
        ...photos,
        ...selected.map((file, index) => ({
          id: crypto.randomUUID(),
          file,
          previewUrl: registerPreview(file),
          altText: "",
          primary: !photos.length && index === 0,
        })),
      ]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not select images.");
    }
  };
  const next = () => {
    if (step === 1) {
      try {
        prepareVariationAxes(axes, [], rows);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Complete your options.");
        return;
      }
    }
    if (
      step === 2 &&
      (!row.sku.trim() ||
        rows.some((other) => other.id !== row.id && other.sku.trim().toUpperCase() === row.sku.trim().toUpperCase()))
    ) {
      toast.error("Choose a unique SKU before continuing.");
      return;
    }
    setStep(Math.min(VARIATION_STEPS.length - 1, step + 1));
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!saving) onOpenChange(value);
      }}
    >
      <DialogContent
        className="flex max-h-[94dvh] w-[calc(100vw-1rem)] max-w-6xl flex-col gap-0 overflow-hidden p-0"
        aria-describedby="variation-step-description"
      >
        <DialogHeader className="shrink-0 border-b border-slate-200 px-5 py-4 pr-14">
          <DialogTitle>
            {isNew ? "Add variation" : "Edit variation"} · {row.sku || "New SKU"}
          </DialogTitle>
          <p id="variation-step-description" className="text-sm text-slate-500">
            Step {step + 1} of {VARIATION_STEPS.length} · {VARIATION_STEPS[step]}.{" "}
            {row.is_active ? "Available for sale after saving." : "Inactive until you choose to activate it."}
          </p>
        </DialogHeader>
        <nav aria-label="Variation setup steps" className="shrink-0 border-b border-slate-200 bg-slate-50 p-3">
          <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {VARIATION_STEPS.map((label, index) => (
              <li key={label}>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setStep(index)}
                  aria-current={step === index ? "step" : undefined}
                  className={`flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-sky-600 ${step === index ? "bg-sky-700 text-white" : "bg-white text-slate-600 hover:bg-slate-100"}`}
                >
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-current text-xs">
                    {index + 1}
                  </span>
                  {label}
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          <fieldset disabled={saving} className="min-w-0 space-y-4">
            <section hidden={step !== 0} className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold">Add this variation’s images</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Choose images now; they attach to this SKU after the variation is saved. You can skip this step and
                  add them later.
                </p>
              </div>
              <label className="flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-5 text-center focus-within:ring-2 focus-within:ring-sky-600">
                <Upload className="h-6 w-6 text-sky-700" />
                <span className="font-semibold">Choose images</span>
                <span className="text-sm text-slate-500">
                  JPG, PNG, WebP, GIF or AVIF · up to 8 MB each · 12 images per batch
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  multiple
                  className="max-w-full text-sm"
                  aria-label="Choose images for this variation"
                  onChange={(event) => {
                    addPhotos(event.target.files);
                    event.target.value = "";
                  }}
                />
              </label>
              {photos.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {photos.map((photo) => (
                    <article key={photo.id} className="space-y-3 rounded-xl border border-slate-200 p-3">
                      <img
                        src={photo.previewUrl}
                        alt={photo.altText || "Selected variation image"}
                        className="aspect-square max-h-48 w-full rounded-lg bg-slate-50 object-contain"
                      />
                      <label className="block space-y-1 text-sm">
                        Image description
                        <Input
                          value={photo.altText}
                          disabled={photo.attached}
                          placeholder="Describe this image"
                          onChange={(event) =>
                            setPhotos(
                              photos.map((item) =>
                                item.id === photo.id ? { ...item, altText: event.target.value } : item,
                              ),
                            )
                          }
                        />
                      </label>
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant={photo.primary ? "default" : "outline"}
                          onClick={() =>
                            setPhotos(
                              photos.map((item) => ({
                                ...item,
                                primary: item.id === photo.id,
                                primaryApplied: false,
                              })),
                            )
                          }
                        >
                          <Star className="h-4 w-4" /> {photo.primary ? "Primary image" : "Set primary"}
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          disabled={photo.attached}
                          aria-label="Remove selected image"
                          title={
                            photo.attached
                              ? "This image is saved. Remove it in Saved images below."
                              : "Remove from this draft"
                          }
                          onClick={() => {
                            const rest = photos.filter((item) => item.id !== photo.id);
                            if (photo.primary && rest.length)
                              rest[0] = { ...rest[0], primary: true, primaryApplied: false };
                            setPhotos(rest);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <p className="text-xs text-slate-500">
                        {photo.attached
                          ? "Association saved; retry completes any remaining primary-image step."
                          : photo.file
                            ? "Selected locally — not uploaded yet"
                            : "Copied image — a separate association will be saved for this SKU"}
                      </p>
                    </article>
                  ))}
                </div>
              )}
              {!isNew && (
                <ProductImageManager
                  productSku={productSku}
                  productId={productId}
                  initialVariantSku={row.sku}
                  variantOnly
                />
              )}
            </section>
            <section hidden={step !== 1} className="space-y-4">
              <div className="rounded-lg border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900">
                These options are shared by every variation in this product. Define them once here, then choose this
                SKU’s values in Step 3.
              </div>
              {optionsEditor}
            </section>
            <section hidden={step !== 2} className="space-y-4">
              <h3 className="text-lg font-semibold">Name, SKU and option values</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1 text-sm font-medium">
                  SKU / item code
                  <Input
                    value={row.sku}
                    readOnly={!isNew}
                    maxLength={120}
                    onChange={(event) => updateRow(row.id, { sku: event.target.value })}
                    className="font-mono"
                  />
                </label>
                <label className="space-y-1 text-sm font-medium">
                  Barcode / GTIN (optional)
                  <Input
                    value={row.barcode ?? ""}
                    onChange={(event) => updateRow(row.id, { barcode: event.target.value })}
                  />
                </label>
                <label className="space-y-1 text-sm font-medium">
                  Variation name (optional)
                  <Input
                    value={row.attributes.variant_label ?? ""}
                    placeholder="Uses the selected values when left blank"
                    onChange={(event) =>
                      updateRow(row.id, {
                        attributes: { ...row.attributes, variant_label: event.target.value },
                      })
                    }
                  />
                </label>
                {numberField("sort_order", "Display order")}
              </div>
              {!isNew && (
                <p className="text-sm text-slate-500">
                  Saved SKU codes stay fixed to preserve orders and images. You can change the variation name and option
                  values.
                </p>
              )}
              {!axes.length && (
                <p className="text-sm text-slate-500">
                  No shared options yet. Go to Product options to add Wattage, Size, Colour or another attribute.
                </p>
              )}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {axes
                  .filter((axis, index, all) =>
                    all.findIndex((other) => other.axis_key === axis.axis_key || other.label.trim().toLowerCase() === axis.label.trim().toLowerCase()) === index)
                  .map((axis) => (
                  <label key={axis.id} className="space-y-1 text-sm font-medium">
                    {axis.label}
                    <select
                      className="block h-11 w-full rounded-lg border border-slate-200 bg-white px-3"
                      value={row.attributes[axis.axis_key] ?? ""}
                      onChange={(event) =>
                        updateRow(row.id, {
                          attributes: { ...row.attributes, [axis.axis_key]: event.target.value },
                        })
                      }
                    >
                      <option value="">Select a value</option>
                      {[...new Set(axis.values.map((value) => value.trim()).filter(Boolean))].map((value) => (
                        <option key={value} value={value}>
                          {value}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
              <VariantSpecifications row={row} axes={axes} updateRow={updateRow} />
            </section>
            <section hidden={step !== 3} className="space-y-4">
              <h3 className="text-lg font-semibold">Prices and minimum order quantities</h3>
              <p className="text-sm text-slate-500">
                Set customer, retailer and distributor prices for this SKU. Blank partner prices remain unset and do
                not inherit Customer pricing.
              </p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {numberField("mrp", "MRP ₹")}
                {numberField("price", "Customer price ₹")}
                {numberField("retailer_price", "Retailer price ₹")}
                {numberField("distributor_price", "Distributor price ₹")}
                {numberField("moq", "Customer MOQ", 1)}
                {numberField("retailer_moq", "Retailer MOQ", 1)}
                {numberField("distributor_moq", "Distributor MOQ", 1)}
                {numberField("pack_size", "Pieces per pack", 1)}
              </div>
            </section>
            <section hidden={step !== 4} className="space-y-5">
              <h3 className="text-lg font-semibold">Stock, weight and dimensions</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {numberField("stock", "Stock quantity")}
                {numberField("low_stock_threshold", "Low-stock alert threshold")}
              </div>
              <VariantSection title="Single unit">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {numberField("weight_g", "Weight (g)")}
                  {numberField("dim_l", "Length (cm)")}
                  {numberField("dim_w", "Width (cm)")}
                  {numberField("dim_h", "Height (cm)")}
                </div>
              </VariantSection>
              <VariantSection title="Shipping package">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {numberField("pack_weight_g", "Customer weight (g)")}
                  {numberField("pack_l", "Customer length (cm)")}
                  {numberField("pack_w", "Customer width (cm)")}
                  {numberField("pack_h", "Customer height (cm)")}
                  {numberField("retailer_pack_weight_g", "Retailer weight (g)")}
                  {numberField("retailer_pack_l", "Retailer length (cm)")}
                  {numberField("retailer_pack_w", "Retailer width (cm)")}
                  {numberField("retailer_pack_h", "Retailer height (cm)")}
                  {numberField("distributor_pack_weight_g", "Distributor weight (g)")}
                  {numberField("distributor_pack_l", "Distributor length (cm)")}
                  {numberField("distributor_pack_w", "Distributor width (cm)")}
                  {numberField("distributor_pack_h", "Distributor height (cm)")}
                </div>
              </VariantSection>
              <p className="text-sm text-slate-500">
                New and duplicated variations start with zero stock. Enter the real quantity; stock changes use the
                existing inventory safeguards.
              </p>
            </section>
            <section hidden={step !== 5} className="space-y-4">
              <h3 className="text-lg font-semibold">Review this variation</h3>
              <dl className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
                {[
                  ["Variation", variantName(row)],
                  ["SKU", row.sku],
                  ["Customer price", row.price === null ? "Not set" : money(row.price)],
                  ["Retailer price", row.retailer_price === null ? "Not set" : money(row.retailer_price)],
                  [
                    "Distributor price",
                    row.distributor_price === null ? "Not set" : money(row.distributor_price),
                  ],
                  ["Stock", String(row.stock ?? 0)],
                  ["Selected images", String(photos.length)],
                  [
                    "Options",
                    axes
                      .map((axis) => `${axis.label}: ${row.attributes[axis.axis_key] || "Not selected"}`)
                      .join(" · ") || "No options",
                  ],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-sm text-slate-500">{label}</dt>
                    <dd className="mt-1 break-words text-sm font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
              <label className="flex items-center gap-3 rounded-lg border border-slate-200 p-4 text-sm font-medium">
                <Switch checked={row.is_active} onCheckedChange={(value) => updateRow(row.id, { is_active: value })} />
                Available for sale after saving
              </label>
              {issues.length > 0 && (
                <div role="alert" className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
                  <p className="font-semibold">Check these details</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    {issues.map((issue) => (
                      <li key={issue}>{issue}</li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="text-sm text-slate-500">
                Saving includes the shared options and all unsaved variations in this family. Image uploads follow the
                successful SKU save. If an image fails, the variation stays saved and you can retry the pending image.
              </p>
            </section>
          </fieldset>
        </div>
        <DialogFooter className="grid shrink-0 grid-cols-2 gap-2 border-t border-slate-200 bg-white px-5 py-4 sm:flex sm:flex-wrap">
          <Button type="button" variant="ghost" disabled={saving} onClick={() => onOpenChange(false)}>
            Close · keep edits
          </Button>
          {!isNew && (
            <Button type="button" variant="outline" disabled={saving} onClick={() => duplicateRow(row)}>
              <Copy className="h-4 w-4" /> Duplicate variation
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            disabled={saving || step === 0}
            onClick={() => setStep(Math.max(0, step - 1))}
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
          {step < VARIATION_STEPS.length - 1 ? (
            <Button type="button" disabled={saving} onClick={next}>
              Next <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button type="button" disabled={saving || issues.length > 0} onClick={save}>
              <Save className="h-4 w-4" /> {saving ? "Saving…" : "Save all variant changes"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function VariantSpecifications({
  row,
  axes,
  updateRow,
}: {
  row: Variant;
  axes: Axis[];
  updateRow: (id: string, patch: Partial<Variant>) => void;
}) {
  const [key, setKey] = useState("");
  const extra = Object.entries(row.attributes).filter(
    ([name]) => {
      if (name === "variant_label") return false;
      // Older SKUs may store the same option under another key (e.g. wattage vs watts).
      const stem = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 4);
      return !axes.some((axis) => axis.axis_key === name || stem(axis.axis_key) === stem(name) || stem(axis.label) === stem(name));
    },
  );
  return (
    <section className="space-y-3 rounded-xl border border-slate-200 p-4">
      <h3 className="font-semibold">SKU-specific specifications</h3>
      <p className="text-sm text-slate-500">
        Add only verified details for this SKU. These do not generate combinations. Common specifications belong to the
        family.
      </p>
      {extra.map(([name, value]) => (
        <label key={name} className="block text-sm">
          {name}
          <Input
            value={value}
            onChange={(event) => updateRow(row.id, { attributes: { ...row.attributes, [name]: event.target.value } })}
          />
        </label>
      ))}
      <div className="flex gap-2">
        <Input
          aria-label="New specification name"
          placeholder="Specification name"
          value={key}
          onChange={(event) => setKey(event.target.value)}
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            const name = key.trim();
            if (
              !name ||
              name === "variant_label" ||
              Object.hasOwn(row.attributes, name) ||
              axes.some((axis) => axis.axis_key === name)
            )
              return toast.error("Enter a new specification name");
            updateRow(row.id, { attributes: { ...row.attributes, [name]: "" } });
            setKey("");
          }}
        >
          Add specification
        </Button>
      </div>
    </section>
  );
}

function LowestStartingPrice({
  rows,
  field,
  label,
}: {
  rows: Variant[];
  field: "price" | "retailer_price" | "distributor_price";
  label: string;
}) {
  const values = rows
    .map((row) => row[field])
    .filter((value): value is number => value !== null && Number.isFinite(value) && value >= 0);
  const lowest = values.length ? Math.min(...values) : 0;

  return (
    <div className="grid gap-3 md:grid-cols-[320px_minmax(0,1fr)] md:items-center">
      <div className="text-sm font-medium text-slate-700">{label} *</div>
      <Input value={lowest} readOnly className="bg-slate-50" />
    </div>
  );
}

function LowStockEditor({
  rows,
  updateRow,
  title,
  quantityLabel,
}: {
  rows: Variant[];
  updateRow: (id: string, patch: Partial<Variant>) => void;
  title: string;
  quantityLabel: string;
}) {
  const first = rows[0]?.low_stock_threshold ?? 10;
  const applyAll = (value: number) => {
    for (const row of rows) updateRow(row.id, { low_stock_threshold: value });
  };

  return (
    <section className="space-y-3 border-t border-slate-200 pt-5">
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      <div className="grid gap-3 md:grid-cols-[320px_minmax(0,1fr)] md:items-center">
        <div className="text-sm text-slate-700">{quantityLabel}</div>
        <Input
          type="number"
          min="0"
          step="1"
          value={first}
          onChange={(event) => applyAll(Math.max(0, Math.trunc(Number(event.target.value || 0))))}
        />
      </div>
    </section>
  );
}

function StockVisibilityReference({ prefix = "" }: { prefix?: string }) {
  return (
    <section className="space-y-3 border-t border-slate-200 pt-5">
      <h3 className="text-sm font-semibold text-slate-900">{prefix}Stock Visibility State</h3>
      <div className="space-y-2">
        <label className="flex items-center gap-3 text-sm text-slate-700">
          <input type="radio" checked readOnly />
          Show {prefix.toLowerCase()}Stock Quantity
        </label>
        <label className="flex items-center gap-3 text-sm text-slate-400">
          <input type="radio" disabled />
          Show {prefix.toLowerCase()}Stock With Text Only
        </label>
        <label className="flex items-center gap-3 text-sm text-slate-400">
          <input type="radio" disabled />
          Hide {prefix.toLowerCase()}Stock
        </label>
      </div>
      <p className="text-xs text-amber-700">
        Aurona currently stores stock quantity per SKU but has no persisted stock-visibility mode field. “Show Stock
        Quantity” remains the safe active behaviour until that database field is added.
      </p>
    </section>
  );
}

const SEGMENT_PRICE_FIELDS: Record<
  PriceSegment,
  { label: string; mrpKey: "mrp" | "retailer_mrp" | "distributor_mrp"; priceKey: "price" | "retailer_price" | "distributor_price"; stockKey: "stock" | "retailer_stock" | "distributor_stock"; packSizeKey: "pack_size" | "retailer_pack_size" | "distributor_pack_size" }
> = {
  customer: { label: "Customer", mrpKey: "mrp", priceKey: "price", stockKey: "stock", packSizeKey: "pack_size" },
  retailer: { label: "Retailer", mrpKey: "retailer_mrp", priceKey: "retailer_price", stockKey: "retailer_stock", packSizeKey: "retailer_pack_size" },
  distributor: { label: "Distributor", mrpKey: "distributor_mrp", priceKey: "distributor_price", stockKey: "distributor_stock", packSizeKey: "distributor_pack_size" },
};

const roundMoney = (value: number) => Number(value.toFixed(2));
const clampPct = (value: number) => Math.min(100, Math.max(0, value));

/** Discount shown for a row: persisted for customer, derived for the other two. */
function segmentDiscount(row: Variant, segment: PriceSegment): number {
  if (segment === "customer") return Number(row.discount_pct ?? 0);
  const { mrpKey, priceKey } = SEGMENT_PRICE_FIELDS[segment];
  const mrp = Number((row[mrpKey] as number | null) ?? 0);
  const price = Number((row[priceKey] as number | null) ?? 0);
  if (!mrp || !price || price > mrp) return 0;
  return Number(clampPct(((mrp - price) / mrp) * 100).toFixed(2));
}

/**
 * Bulk price setter for the currently selected account type only: pick an option
 * (Wattage, Size, Colour…) and one of its values, then apply MRP / discount / price.
 */
function BulkPriceByOption({
  rows,
  updateRow,
  segment,
}: {
  rows: Variant[];
  updateRow: (id: string, patch: Partial<Variant>) => void;
  segment: PriceSegment;
}) {
  const { label, mrpKey, priceKey, stockKey, packSizeKey } = SEGMENT_PRICE_FIELDS[segment];
  const moqKey = BUYER_MOQ_FIELDS[segment];

  const optionKeys = React.useMemo(() => {
    const keys: string[] = [];
    for (const row of rows) {
      for (const key of Object.keys(row.attributes ?? {})) {
        if (key.startsWith("__")) continue;
        if (!keys.includes(key)) keys.push(key);
      }
    }
    return keys;
  }, [rows]);

  const defaultGroupKey = optionKeys.find((key) => /watt/i.test(key)) ?? optionKeys[0] ?? "";
  const [groupKey, setGroupKey] = useState(defaultGroupKey);
  const [drafts, setDrafts] = useState<
    Record<string, Partial<Record<"mrp" | "discount" | "price" | "stock" | "pack_size" | "moq", string>>>
  >({});

  useEffect(() => {
    if (!optionKeys.length) {
      if (groupKey) setGroupKey("");
      return;
    }
    if (!optionKeys.includes(groupKey)) setGroupKey(defaultGroupKey);
  }, [optionKeys, groupKey, defaultGroupKey]);

  const activeKey = optionKeys.includes(groupKey) ? groupKey : defaultGroupKey;
  const groupValues = React.useMemo(() => {
    const values: string[] = [];
    for (const row of rows) {
      const value = row.attributes?.[activeKey];
      if (value && !values.includes(value)) values.push(value);
    }
    return values;
  }, [rows, activeKey]);

  const [priceFilters, setPriceFilters] = useState<Record<string, string>>({});
  const filteredRows = rows.filter((row) =>
    optionKeys.every((key) => {
      if (key === activeKey) return true;
      const wanted = priceFilters[key];
      return !wanted || wanted === "__all" || row.attributes?.[key] === wanted;
    }),
  );
  const filterValues = (key: string) => {
    const list: string[] = [];
    for (const row of rows) {
      const value = row.attributes?.[key];
      if (value && !list.includes(value)) list.push(value);
    }
    return list;
  };

  const optionLabel = (key: string) =>
    key
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());

  const setDraft = (
    group: string,
    field: "mrp" | "discount" | "price" | "stock" | "pack_size" | "moq",
    value: string,
  ) =>
    setDrafts((current) => ({
      ...current,
      [group]: { ...current[group], [field]: value },
    }));

  const parseOptional = (raw: string | undefined, fieldLabel: string, integer = false) => {
    if (raw === undefined || raw.trim() === "") return null;
    const value = Number(raw);
    if (!Number.isFinite(value) || value < 0 || (integer && !Number.isInteger(value))) {
      throw new Error(`Enter a valid ${fieldLabel.toLowerCase()}.`);
    }
    return value;
  };

  const applyGroup = (group: string) => {
    const matching = filteredRows.filter((row) => row.attributes?.[activeKey] === group);
    if (!matching.length) {
      toast.error("No variations match that option.");
      return;
    }

    const draft = drafts[group] ?? {};
    try {
      const mrp = parseOptional(draft.mrp, "MRP");
      const discount = parseOptional(draft.discount, "discount");
      const price = parseOptional(draft.price, `${label} price`);
      const stock = parseOptional(draft.stock, "stock", true);
      const packSize = parseOptional(draft.pack_size, "pack size");
      const moq = parseOptional(draft.moq, "MOQ", true);
      if (moq !== null && moq < 1) throw new Error("MOQ must be at least 1.");

      if ([mrp, discount, price, stock, packSize, moq].every((value) => value === null)) {
        toast.error(`Enter at least one value for ${group}.`);
        return;
      }

      for (const row of matching) {
        const patch: Record<string, unknown> = {};
        const currentMrp = Number((row[mrpKey] as number | null) ?? 0);
        const baseMrp = mrp ?? currentMrp;

        if (mrp !== null) patch[mrpKey] = mrp;
        if (price !== null) {
          patch[priceKey] = price;
          if (segment === "customer" && baseMrp > 0) {
            patch.discount_pct = Number(clampPct(((baseMrp - price) / baseMrp) * 100).toFixed(2));
          }
        } else if (discount !== null) {
          const safeDiscount = clampPct(discount);
          if (segment === "customer") patch.discount_pct = safeDiscount;
          if (baseMrp > 0) patch[priceKey] = roundMoney(baseMrp - (baseMrp * safeDiscount) / 100);
        } else if (mrp !== null) {
          const existingDiscount = segmentDiscount(row, segment);
          if (existingDiscount > 0) {
            patch[priceKey] = roundMoney(mrp - (mrp * existingDiscount) / 100);
          }
        }

        if (stock !== null) patch[stockKey] = stock;
        if (packSize !== null) patch[packSizeKey] = packSize;
        if (moq !== null) patch[moqKey] = moq;
        updateRow(row.id, patch as Partial<Variant>);
      }

      toast.success(
        `${label} pricing/details applied to ${matching.length} SKU${matching.length === 1 ? "" : "s"}.`,
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Enter valid values.");
    }
  };

  if (!optionKeys.length || !activeKey || !groupValues.length) return null;

  const fields: Array<{
    key: "mrp" | "discount" | "price" | "stock" | "pack_size" | "moq";
    label: string;
    placeholder: string;
  }> = [
    { key: "mrp", label: "MRP", placeholder: "MRP" },
    { key: "discount", label: "Discount %", placeholder: "%" },
    { key: "price", label, placeholder: `${label} price` },
    { key: "stock", label: "Stock", placeholder: "Stock" },
    { key: "pack_size", label: "Pack", placeholder: "Pack size" },
    { key: "moq", label: "MOQ", placeholder: "MOQ (PCs)" },
  ];

  return (
    <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h3 className="font-semibold text-slate-950">Set {label.toLowerCase()} prices by {optionLabel(activeKey)}</h3>
          <p className="mt-1 text-xs text-slate-500">
            Apply one set of {label.toLowerCase()} prices to every SKU sharing the same option value. Prices stay
            separate for this account type, including stock and pack size. The SKU identity remains shared.
          </p>
        </div>

        <label className="min-w-[220px] text-xs font-medium text-slate-600">
          Group pricing by
          <select
            className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-slate-500"
            value={activeKey}
            onChange={(event) => setGroupKey(event.target.value)}
          >
            {optionKeys.map((key) => (
              <option key={key} value={key}>
                {optionLabel(key)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {optionKeys.filter((key) => key !== activeKey).length > 0 && (
        <div className="mb-3 flex flex-wrap items-end gap-3">
          {optionKeys.filter((key) => key !== activeKey).map((key) => (
            <label key={key} className="flex flex-col gap-1 text-xs font-medium text-slate-600">
              Filter: {optionLabel(key)}
              <select
                className="h-9 rounded-md border border-slate-300 bg-white px-2 text-sm text-slate-900"
                value={priceFilters[key] ?? "__all"}
                onChange={(event) => setPriceFilters((current) => ({ ...current, [key]: event.target.value }))}
              >
                <option value="__all">All</option>
                {filterValues(key).map((value) => (
                  <option key={value} value={value}>{value}</option>
                ))}
              </select>
            </label>
          ))}
          <span className="pb-2 text-xs text-slate-500">{filteredRows.length} matching SKU{filteredRows.length === 1 ? "" : "s"}</span>
        </div>
      )}
      <div className="scrollbar-visible w-full min-w-0 overflow-x-auto overscroll-x-contain" tabIndex={0} role="region" aria-label={`${label} bulk pricing table`}>
        <table className="w-full min-w-[720px] table-fixed border-collapse text-sm">
          <colgroup>
            <col className="w-[14%]" />
            {fields.map((field) => (
              <col key={field.key} className="w-[10%]" />
            ))}
            <col className="w-[26%]" />
          </colgroup>
          <thead className="sticky top-0 z-30 bg-white shadow-sm">
            <tr className="text-left text-xs uppercase tracking-wide text-slate-500">
              <Th className="px-2">{optionLabel(activeKey)}</Th>
              {fields.map((field) => (
                <Th key={field.key} className="px-2">{field.label}</Th>
              ))}
              <Th className="px-2">Apply</Th>
            </tr>
          </thead>
          <tbody>
            {groupValues.map((group) => {
              const count = filteredRows.filter((row) => row.attributes?.[activeKey] === group).length;
              return (
                <tr key={group} className="border-t border-slate-200 bg-white">
                  <Td className="px-2">
                    <div className="font-semibold text-slate-950">{group}</div>
                    <div className="text-xs text-slate-500">
                      {count} SKU{count === 1 ? "" : "s"}
                    </div>
                  </Td>
                  {fields.map((field) => (
                    <Td key={field.key} className="px-2">
                      <Input
                        type="number"
                        min={field.key === "moq" ? "1" : "0"}
                        step={field.key === "stock" || field.key === "moq" ? "1" : "0.01"}
                        className="h-9 w-full min-w-0 px-2 text-xs"
                        inputMode={field.key === "stock" || field.key === "moq" ? "numeric" : "decimal"}
                        placeholder={field.placeholder}
                        value={drafts[group]?.[field.key] ?? ""}
                        onChange={(event) => setDraft(group, field.key, event.target.value)}
                      />
                    </Td>
                  ))}
                  <Td className="px-2">
                    <Button
                      type="button"
                      size="sm"
                      className="h-auto min-h-9 w-full max-w-full whitespace-normal break-words px-1.5 py-1.5 text-center text-xs leading-tight"
                      onClick={() => applyGroup(group)}
                    >
                      Apply to {group}
                    </Button>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-xs text-slate-500">
        Blank fields keep their current values. Nothing is saved until you use the main save button.
      </p>
    </section>
  );
}

function CustomerTab({
  rows,
  updateRow,
  editRow,
  removeRow,
  initialSegment,
  lockSegment,
}: {
  rows: Variant[];
  updateRow: (id: string, patch: Partial<Variant>) => void;
  editRow: (row: Variant) => void;
  removeRow: (row: Variant) => void;
  initialSegment: PriceSegment;
  lockSegment: boolean;
}) {
  const [segment, setSegment] = React.useState<PriceSegment>(initialSegment);

  useEffect(() => {
    setSegment(initialSegment);
  }, [initialSegment]);

  if (!rows.length) {
    return (
      <div className="space-y-5">
        <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-4">
          <div>
            <h2 className="text-base font-semibold text-slate-950">Price &amp; Stock</h2>
            <p className="mt-1 text-xs text-slate-500">
              No variations yet. Create one in Options &amp; Variations, then return here to set pricing.
            </p>
          </div>
        </section>

        <EmptyVariants />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {!lockSegment && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-2">
          {(["customer", "retailer", "distributor"] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setSegment(key)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize transition ${
                segment === key
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {key}
            </button>
          ))}
          <span className="ml-auto text-xs text-slate-500">
            Each account type keeps its own prices, stock and pack size. The shared SKU identity remains the same.
          </span>
        </div>
      )}

      <SegmentPriceTable
        rows={rows}
        updateRow={updateRow}
        segment={segment}
        editRow={editRow}
        removeRow={removeRow}
      />
    </div>
  );
}
type DimensionKey = "weight_g" | "dim_l" | "dim_w" | "dim_h" | "retailer_weight_g" | "retailer_dim_l" | "retailer_dim_w" | "retailer_dim_h" | "distributor_weight_g" | "distributor_dim_l" | "distributor_dim_w" | "distributor_dim_h" | PackageDimensionKey;

type DimensionScope = "unit" | "customer" | "retailer" | "distributor";

const DIMENSION_SCOPES: Array<{
  id: DimensionScope;
  label: string;
  fields: { weight: DimensionKey; l: DimensionKey; w: DimensionKey; h: DimensionKey };
}> = [
  { id: "unit", label: "Single Unit / Pc", fields: { weight: "weight_g", l: "dim_l", w: "dim_w", h: "dim_h" } },
  { id: "customer", label: "Customer package", fields: { weight: "pack_weight_g", l: "pack_l", w: "pack_w", h: "pack_h" } },
  {
    id: "retailer",
    label: "Retailer package",
    fields: { weight: "retailer_pack_weight_g", l: "retailer_pack_l", w: "retailer_pack_w", h: "retailer_pack_h" },
  },
  {
    id: "distributor",
    label: "Distributor package",
    fields: {
      weight: "distributor_pack_weight_g",
      l: "distributor_pack_l",
      w: "distributor_pack_w",
      h: "distributor_pack_h",
    },
  },
];

function BulkDimensionsByOption({
  rows,
  updateRow,
  initialScope,
}: {
  rows: Variant[];
  updateRow: (id: string, patch: Partial<Variant>) => void;
  initialScope: DimensionScope;
}) {
  const optionKeys = React.useMemo(() => {
    const keys: string[] = [];
    for (const row of rows) {
      for (const key of Object.keys(row.attributes ?? {})) {
        if (key.startsWith("__")) continue;
        if (!keys.includes(key)) keys.push(key);
      }
    }
    return keys;
  }, [rows]);

  const valuesByKey = React.useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const key of optionKeys) {
      const list: string[] = [];
      for (const row of rows) {
        const value = row.attributes?.[key];
        if (value && !list.includes(value)) list.push(value);
      }
      map[key] = list;
    }
    return map;
  }, [rows, optionKeys]);

  const [filters, setFilters] = useState<Record<string, string>>({});
  const scope = initialScope;
  const [weight, setWeight] = useState("");
  const [length, setLength] = useState("");
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");

  const matched = rows.filter((row) =>
    optionKeys.every((key) => {
      const wanted = filters[key];
      if (!wanted || wanted === "__all") return true;
      return row.attributes?.[key] === wanted;
    }),
  );

  const active = DIMENSION_SCOPES.find((entry) => entry.id === scope)!;

  const apply = () => {
    if (!matched.length) {
      toast.error("No variations match those options.");
      return;
    }
    const entries: Array<[DimensionKey, string]> = [
      [active.fields.weight, weight],
      [active.fields.l, length],
      [active.fields.w, width],
      [active.fields.h, height],
    ];
    const patch: Record<string, number> = {};
    for (const [key, raw] of entries) {
      if (raw.trim() === "") continue; // empty never overwrites existing values
      const value = Number(raw);
      if (!Number.isFinite(value) || value < 0) {
        toast.error("Enter valid numbers (zero or more).");
        return;
      }
      patch[key] = value;
    }
    if (!Object.keys(patch).length) {
      toast.error("Enter at least one measurement to apply.");
      return;
    }
    for (const row of matched) updateRow(row.id, patch as Partial<Variant>);
    toast.success(
      `${active.label} measurements applied to ${matched.length} variation${matched.length === 1 ? "" : "s"}.`,
    );
  };

  const selectClass =
    "h-9 rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-300";

  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div>
        <h3 className="text-sm font-semibold text-slate-900">Bulk update weight & dimensions</h3>
        <p className="mt-1 text-xs text-slate-500">
          Pick the variations to change, choose whose measurements you are setting, then fill only the fields you want
          to update. Blank fields keep their existing values.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        {optionKeys.map((key) => (
          <label key={key} className="flex flex-col gap-1 text-xs text-slate-500">
            {key.replaceAll("_", " ")}
            <select
              className={selectClass}
              value={filters[key] ?? "__all"}
              onChange={(event) => setFilters((current) => ({ ...current, [key]: event.target.value }))}
            >
              <option value="__all">All variants</option>
              {(valuesByKey[key] ?? []).map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        ))}

      </div>

      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-xs text-slate-500">
          Weight (g)
          <Input type="number" min="0" step="any" value={weight} onChange={(e) => setWeight(e.target.value)} className="h-9 w-28" />
        </label>
        <label className="flex flex-col gap-1 text-xs text-slate-500">
          Length (cm)
          <Input type="number" min="0" step="any" value={length} onChange={(e) => setLength(e.target.value)} className="h-9 w-28" />
        </label>
        <label className="flex flex-col gap-1 text-xs text-slate-500">
          Width (cm)
          <Input type="number" min="0" step="any" value={width} onChange={(e) => setWidth(e.target.value)} className="h-9 w-28" />
        </label>
        <label className="flex flex-col gap-1 text-xs text-slate-500">
          Height (cm)
          <Input type="number" min="0" step="any" value={height} onChange={(e) => setHeight(e.target.value)} className="h-9 w-28" />
        </label>
        <Button type="button" onClick={apply} className="h-9">
          Apply to {matched.length} matching variant{matched.length === 1 ? "" : "s"}
        </Button>
      </div>
    </section>
  );
}

function ShippingTab({
  rows,
  updateRow,
  initialScope,
}: {
  rows: Variant[];
  updateRow: (id: string, patch: Partial<Variant>) => void;
  initialScope: DimensionScope;
}) {
  const scope = DIMENSION_SCOPES.find((entry) => entry.id === initialScope) ?? DIMENSION_SCOPES[0];
  const packageLabel = scope.label;
  const packSizeField: "pack_size" | "retailer_pack_size" | "distributor_pack_size" =
    initialScope === "retailer"
      ? "retailer_pack_size"
      : initialScope === "distributor"
        ? "distributor_pack_size"
        : "pack_size";
  const unitPrefix = initialScope === "retailer" || initialScope === "distributor" ? `${initialScope}_` : "";
  const unitFields: Array<{ key: DimensionKey; label: string; placeholder: string }> = [
    { key: `${unitPrefix}weight_g` as DimensionKey, label: "Weight (g)", placeholder: "Weight" },
    { key: `${unitPrefix}dim_l` as DimensionKey, label: "Length (cm)", placeholder: "Length" },
    { key: `${unitPrefix}dim_w` as DimensionKey, label: "Width (cm)", placeholder: "Width" },
    { key: `${unitPrefix}dim_h` as DimensionKey, label: "Height (cm)", placeholder: "Height" },
  ];
  const fields: Array<{ key: DimensionKey; label: string; placeholder: string }> = [
    { key: scope.fields.weight, label: "Package Weight (g)", placeholder: "Weight" },
    { key: scope.fields.l, label: "Package Length (cm)", placeholder: "Length" },
    { key: scope.fields.w, label: "Package Width (cm)", placeholder: "Width" },
    { key: scope.fields.h, label: "Package Height (cm)", placeholder: "Height" },
  ];

  const copyDown = (
    field: DimensionKey | "pack_size" | "retailer_pack_size" | "distributor_pack_size",
    index: number,
  ) => {
    const value = rows[index]?.[field] as number | null;
    for (const row of rows.slice(index + 1)) {
      updateRow(row.id, { [field]: value } as Partial<Variant>);
    }
    toast.success("Measurement copied to every row below.");
  };

  if (!rows.length) return <EmptyVariants />;

  const inputCell = (
    row: Variant,
    index: number,
    field: DimensionKey | "pack_size" | "retailer_pack_size" | "distributor_pack_size",
    label: string,
    placeholder: string,
    integer = false,
  ) => (
    <Td key={field}>
      <div className="flex min-w-[110px] items-center gap-1">
        <Input
          type="number"
          min="0"
          step={integer ? "1" : "any"}
          inputMode={integer ? "numeric" : "decimal"}
          placeholder={placeholder}
          value={(row[field] as number | null) ?? ""}
          onChange={(event) =>
            updateRow(row.id, {
              [field]: event.target.value === "" ? null : Number(event.target.value),
            } as Partial<Variant>)
          }
          className="h-9 w-[84px] min-w-[84px] px-2 text-xs"
        />
        {index < rows.length - 1 && (
          <button
            type="button"
            title={`Copy ${label} to all rows below`}
            aria-label={`Copy ${label} to all rows below`}
            onClick={() => copyDown(field, index)}
            className="shrink-0 rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </Td>
  );

  return (
    <div className="space-y-4">
      <BulkDimensionsByOption rows={rows} updateRow={(id, patch) => updateRow(id, Object.fromEntries(Object.entries(patch).map(([key, value]) => [`${unitPrefix}${key}`, value])))} initialScope="unit" />

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-4">
          <h3 className="text-base font-semibold text-slate-950">Single Product Weight & Dimensions</h3>
          <p className="mt-1 text-xs text-slate-500">
            Enter the weight, length, width and height for one individual product/SKU.
          </p>
        </div>
        <div className="scrollbar-visible max-h-[70vh] overflow-auto overscroll-contain" tabIndex={0} role="region" aria-label="Single product dimensions table">
          <table className="w-full min-w-[980px] border-collapse text-sm">
            <thead className="sticky top-0 z-30 bg-white shadow-sm">
              <tr className="bg-white text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <Th className={FREEZE_1}>Variation</Th>
                <Th className={FREEZE_2}>SKU</Th>
                {unitFields.map((field) => <Th key={field.key}>{field.label}</Th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.id} className="border-t border-slate-200 align-middle hover:bg-slate-50/70">
                  <Td className={FREEZE_1}><div className="min-w-[210px] break-words font-semibold text-slate-950">{variantName(row)}</div></Td>
                  <Td className={FREEZE_2}><div className="min-w-[180px] break-all font-mono text-xs font-medium text-slate-600">{row.sku}</div></Td>
                  {unitFields.map((field) => inputCell(row, index, field.key, field.label, field.placeholder))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500">
          These measurements belong to one single product, not its outer package.
        </div>
      </section>

      <BulkDimensionsByOption rows={rows} updateRow={updateRow} initialScope={initialScope} />

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-4">
          <h3 className="text-base font-semibold text-slate-950">{packageLabel} Packing Table</h3>
          <p className="mt-1 text-xs text-slate-500">
            Enter the pack quantity and outer package measurements for every shared SKU.
          </p>
        </div>

        <div className="scrollbar-visible max-h-[70vh] overflow-auto overscroll-contain" tabIndex={0} role="region" aria-label={`${packageLabel} package dimensions table`}>
          <table className="w-full min-w-[1150px] border-collapse text-sm">
            <thead className="sticky top-0 z-30 bg-white shadow-sm">
              <tr className="bg-white text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <Th className={FREEZE_1}>Variation</Th>
                <Th className={FREEZE_2}>SKU</Th>
                <Th>Pack Size</Th>
                {fields.map((field) => (
                  <Th key={field.key}>{field.label}</Th>
                ))}
              </tr>
            </thead>

            <tbody>
              {rows.map((row, index) => (
                <tr key={row.id} className="border-t border-slate-200 align-middle hover:bg-slate-50/70">
                  <Td className={FREEZE_1}>
                    <div className="min-w-[210px] break-words font-semibold text-slate-950">{variantName(row)}</div>
                  </Td>
                  <Td className={FREEZE_2}>
                    <div className="min-w-[180px] break-all font-mono text-xs font-medium text-slate-600">{row.sku}</div>
                  </Td>
                  {inputCell(row, index, packSizeField, "Pack Size", "Pack size", true)}
                  {fields.map((field) =>
                    inputCell(row, index, field.key, field.label, field.placeholder),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500">
          These values belong to {packageLabel.toLowerCase()}. Use the main save button to store all changes.
        </div>
      </section>
    </div>
  );
}

function AxisEditor({
  rows,
  variants,
  setRows,
  setVariants,
  saving,
  saveAxes,
  excluded,
  setExcluded,
  draftOnly,
}: {
  rows: Axis[];
  variants: Variant[];
  setRows: (rows: Axis[]) => void;
  setVariants: React.Dispatch<React.SetStateAction<Variant[]>>;
  saving: boolean;
  saveAxes: (generate: boolean, selectedCombinations?: Record<string, string>[]) => Promise<void>;
  excluded: Record<string, string[]>;
  setExcluded: React.Dispatch<React.SetStateAction<Record<string, string[]>>>;
  draftOnly: boolean;
}) {
  const [valueDrafts, setValueDrafts] = useState<Record<string, string>>({});
  const [selectedCombinationKeys, setSelectedCombinationKeys] = useState<Set<string>>(new Set());
  const [needsRegeneration, setNeedsRegeneration] = useState(false);

  const updateAxis = (id: string, patch: Partial<Axis>) => {
    setNeedsRegeneration(true);
    setRows(rows.map((axis) => (axis.id === id ? { ...axis, ...patch } : axis)));
  };

  const addAxis = (preset?: { key: string; label: string }) => {
    let sequence = rows.length + 1;
    while (rows.some((axis) => axis.axis_key === `option_${sequence}`)) sequence++;
    const key = preset?.key ?? `option_${sequence}`;
    if (rows.some((axis) => axis.axis_key === key)) return;
    setNeedsRegeneration(true);
    setRows([
      ...rows,
      {
        id: `new-${crypto.randomUUID()}`,
        axis_key: key,
        label: preset?.label ?? "Option",
        values: [],
        sort_order: rows.length,
      },
    ]);
  };

  const removeAxis = (axis: Axis) => {
    const affected = variants.filter((row) => row.attributes?.[axis.axis_key]);
    if (
      affected.length &&
      !confirm(
        `Remove ${axis.label}? ${affected.length} existing variation${affected.length === 1 ? "" : "s"} use this option. They will be kept for data safety and made inactive; their historical variation data will remain unchanged.`,
      )
    )
      return;
    if (!affected.length && !confirm(`Remove ${axis.label}?`)) return;

    setNeedsRegeneration(true);
    setVariants((current) =>
      current.map((row) =>
        row.attributes?.[axis.axis_key] ? { ...row, is_active: false } : row,
      ),
    );
    setExcluded((current) => {
      const next = { ...current };
      delete next[axis.id];
      return next;
    });
    setRows(
      rows
        .filter((row) => row.id !== axis.id)
        .map((row, index) => ({ ...row, sort_order: index })),
    );
    toast.success(
      affected.length
        ? `${axis.label} removed. Affected saved variations were made inactive so their pricing/stock data is preserved.`
        : `${axis.label} removed.`,
    );
  };

  const removeValue = (axis: Axis, value: string) => {
    const affected = variants.filter((row) => row.attributes?.[axis.axis_key] === value);
    if (
      affected.length &&
      !confirm(
        `Remove "${value}" from ${axis.label}? ${affected.length} existing variation${affected.length === 1 ? "" : "s"} use this value. They will be kept for data safety but made inactive.`,
      )
    )
      return;

    const nextValues = axis.values.filter((item) => item.trim() !== value.trim());
    if (!nextValues.length) {
      toast.error(`${axis.label} needs at least one value. Remove the whole option instead.`);
      return;
    }

    setNeedsRegeneration(true);
    setVariants((current) =>
      current.map((row) =>
        row.attributes?.[axis.axis_key] === value ? { ...row, is_active: false } : row,
      ),
    );
    setExcluded((current) => ({
      ...current,
      [axis.id]: (current[axis.id] ?? []).filter((item) => item !== value),
    }));
    updateAxis(axis.id, { values: nextValues });
    toast.success(
      affected.length
        ? `"${value}" removed. Affected variations were made inactive; existing pricing and stock were preserved.`
        : `"${value}" removed.`,
    );
  };

  const activeAxes = rows
    .map((axis) => ({
      ...axis,
      values: [...new Set(axis.values.map((value) => value.trim()).filter(Boolean))].filter(
        (value) => !(excluded[axis.id] ?? []).includes(value),
      ),
    }))
    .filter((axis) => axis.values.length > 0);

  const combinationKey = (attributes: Record<string, string>) =>
    activeAxes.map((axis) => `${axis.axis_key}=${attributes[axis.axis_key] ?? ""}`).join("||");

  let allCombinations: Record<string, string>[] = [];
  let missing: Record<string, string>[] = [];
  try {
    if (activeAxes.length === rows.length && activeAxes.length > 0) {
      const currentVariants = selectCurrentVariantRows(variants, activeAxes);
      allCombinations = missingCombinations(activeAxes, []);
      missing = missingCombinations(activeAxes, currentVariants);
    }
  } catch {
    allCombinations = [];
    missing = [];
  }

  const missingKeys = new Set(missing.map(combinationKey));
  const existingKeys = new Set(allCombinations.map(combinationKey).filter((key) => !missingKeys.has(key)));

  // New valid combinations start selected automatically. Manual unticks are preserved.
  const combinationSignature = missing.map(combinationKey).join("###");
  useEffect(() => {
    setSelectedCombinationKeys((current) => {
      const valid = new Set(missing.map(combinationKey));
      const next = new Set([...current].filter((key) => valid.has(key)));
      if (next.size === 0) valid.forEach((key) => next.add(key));
      return next;
    });
    // combinationSignature is intentionally the dependency: it changes only when combinations change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [combinationSignature]);

  const presets = PRODUCT_VARIATION_PRESETS;

  const selectedMissing = missing.filter((attributes) => selectedCombinationKeys.has(combinationKey(attributes)));

  const toggleCombination = (attributes: Record<string, string>) => {
    const key = combinationKey(attributes);
    if (existingKeys.has(key)) return;
    setSelectedCombinationKeys((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const setGroup = (groupValue: string, checked: boolean) => {
    const first = activeAxes[0];
    if (!first) return;
    const groupKeys = missing.filter((attributes) => attributes[first.axis_key] === groupValue).map(combinationKey);
    setSelectedCombinationKeys((current) => {
      const next = new Set(current);
      groupKeys.forEach((key) => (checked ? next.add(key) : next.delete(key)));
      return next;
    });
  };

  const generate = () => {
    if (!rows.length) return toast.error("Add at least one option first.");
    if (rows.some((axis) => !axis.label.trim() || !axis.values.length))
      return toast.error("Give every option a name and at least one value.");
    if (!missing.length && !needsRegeneration)
      return toast.info("All selected combinations already exist.");
    if (missing.length && !selectedMissing.length)
      return toast.error("Select at least one SKU combination to generate.");
    void saveAxes(true, selectedMissing).then(() => setNeedsRegeneration(false));
  };

  return (
    <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div>
        <h3 className="text-lg font-semibold text-slate-950">Create product variations</h3>
        <p className="mt-1 text-sm text-slate-500">
          One product, all its wattages, colours, sizes and models. Add only what this product needs.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <p className="text-sm font-semibold text-slate-800">1. Choose options</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {presets.map(([key, label]) => {
            const selected = rows.find((axis) => axis.axis_key === key);
            return (
              <Button
                key={key}
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  if (!selected) {
                    addAxis({ key, label });
                    return;
                  }
                  document
                    .getElementById(`variation-axis-${selected.id}`)
                    ?.scrollIntoView({ behavior: "smooth", block: "center" });
                }}
                title={selected ? `${label} is already selected — click to edit its values` : `Add ${label}`}
              >
                {selected ? (
                  <span className="mr-1 font-semibold text-emerald-700">✓</span>
                ) : (
                  <Plus className="mr-1 h-4 w-4" />
                )}
                {label}
              </Button>
            );
          })}
          <Button type="button" size="sm" variant="outline" onClick={() => addAxis()}>
            <Plus className="mr-1 h-4 w-4" /> Other option
          </Button>
        </div>
      </div>

      {rows.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-slate-800">2. Enter values</p>
          {rows.map((axis) => (
            <div
              key={axis.id}
              id={`variation-axis-${axis.id}`}
              className="rounded-xl border border-slate-200 p-3 sm:p-4"
            >
              <div className="grid gap-3 md:grid-cols-[180px_1fr_auto] md:items-start">
                <label>
                  <FieldTitle>Option</FieldTitle>
                  <Input
                    className="mt-1"
                    value={axis.label}
                    onChange={(event) =>
                      updateAxis(axis.id, {
                        label: event.target.value,
                        ...(axis.id.startsWith("new-")
                          ? {
                              axis_key:
                                event.target.value
                                  .trim()
                                  .toLowerCase()
                                  .replace(/[^a-z0-9_]+/g, "_") || axis.axis_key,
                            }
                          : {}),
                      })
                    }
                  />
                </label>

                <label>
                  <FieldTitle>Values</FieldTitle>
                  <Textarea
                    className="mt-1 min-h-[72px]"
                    value={valueDrafts[axis.id] ?? axis.values.join(", ")}
                    placeholder={
                      axis.axis_key === "wattage"
                        ? "5W, 7W, 9W, 12W"
                        : axis.axis_key === "output_colour"
                          ? "Warm White, Natural White, Cool White"
                          : "Type or paste values separated by commas"
                    }
                    onChange={(event) => {
                      const raw = event.target.value;
                      setValueDrafts((current) => ({ ...current, [axis.id]: raw }));
                      updateAxis(axis.id, { values: parsePastedValues(raw) });
                    }}
                    onBlur={() =>
                      setValueDrafts((current) => {
                        const next = { ...current };
                        delete next[axis.id];
                        return next;
                      })
                    }
                  />
                  <span className="mt-1 block text-xs text-slate-500">
                    Paste comma-separated values or one value per line.
                  </span>
                </label>

                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="mt-5"
                  onClick={() => removeAxis(axis)}
                  aria-label={`Remove ${axis.label}`}
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>

              {axis.values.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {[...new Set(axis.values.map((value) => value.trim()).filter(Boolean))].map((value) => (
                    <span
                      key={value}
                      className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 py-1 pl-3 pr-1 text-xs font-medium text-sky-800"
                    >
                      {value}
                      <button
                        type="button"
                        onClick={() => removeValue(axis, value)}
                        className="grid h-6 w-6 place-items-center rounded-full text-red-600 hover:bg-red-50"
                        title={`Remove ${value}`}
                        aria-label={`Remove ${value} from ${axis.label}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {allCombinations.length > 0 && (
        <div className="space-y-3 rounded-xl border border-slate-200 p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-semibold text-slate-900">3. Choose the real SKU combinations</p>
              <p className="mt-1 text-sm text-slate-500">
                Tick only combinations that this product actually has. Existing SKUs are protected.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setSelectedCombinationKeys(new Set(missing.map(combinationKey)))}
              >
                Select all new
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setSelectedCombinationKeys(new Set())}>
                Clear new
              </Button>
            </div>
          </div>

          {activeAxes[0] && (
            <div className="space-y-4">
              {activeAxes[0].values.map((groupValue) => {
                const first = activeAxes[0];
                const group = allCombinations.filter((attributes) => attributes[first.axis_key] === groupValue);
                const groupMissing = group.filter((attributes) => missingKeys.has(combinationKey(attributes)));
                const selectedCount = groupMissing.filter((attributes) =>
                  selectedCombinationKeys.has(combinationKey(attributes)),
                ).length;

                return (
                  <section key={groupValue} className="overflow-hidden rounded-xl border border-slate-200">
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-4 py-3">
                      <div>
                        <span className="text-sm text-slate-500">{first.label}</span>
                        <strong className="ml-2 text-slate-950">{groupValue}</strong>
                        <span className="ml-2 text-xs text-slate-500">
                          {selectedCount}/{groupMissing.length} new selected
                        </span>
                      </div>
                      {groupMissing.length > 0 && (
                        <div className="flex gap-2">
                          <Button type="button" size="sm" variant="ghost" onClick={() => setGroup(groupValue, true)}>
                            Select all
                          </Button>
                          <Button type="button" size="sm" variant="ghost" onClick={() => setGroup(groupValue, false)}>
                            Clear
                          </Button>
                        </div>
                      )}
                    </div>

                    <div className="grid gap-2 p-3 sm:grid-cols-2 xl:grid-cols-3">
                      {group.map((attributes) => {
                        const key = combinationKey(attributes);
                        const exists = existingKeys.has(key);
                        const checked = exists || selectedCombinationKeys.has(key);
                        return (
                          <label
                            key={key}
                            className={`flex min-w-0 items-start gap-3 rounded-lg border p-3 ${
                              exists
                                ? "border-emerald-200 bg-emerald-50"
                                : checked
                                  ? "border-sky-300 bg-sky-50"
                                  : "border-slate-200 bg-white"
                            }`}
                          >
                            <input
                              type="checkbox"
                              className="mt-1 h-4 w-4"
                              checked={checked}
                              disabled={exists}
                              onChange={() => toggleCombination(attributes)}
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block break-words text-sm font-semibold text-slate-900">
                                {activeAxes
                                  .map((axis) => attributes[axis.axis_key])
                                  .filter(Boolean)
                                  .join(" / ")}
                              </span>
                              <span className="mt-1 block break-words text-xs text-slate-500">
                                {activeAxes.map((axis) => `${axis.label}: ${attributes[axis.axis_key]}`).join(" · ")}
                              </span>
                            </span>
                            {exists && (
                              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                                Existing
                              </span>
                            )}
                          </label>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="rounded-xl border border-sky-200 bg-sky-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-semibold text-sky-950">4. Generate selected variations</p>
            <p className="mt-1 text-sm text-sky-800">
              {allCombinations.length
                ? `${allCombinations.length} possible · ${existingKeys.size} existing · ${selectedMissing.length} new selected`
                : "Enter all option values above to build combinations."}
            </p>
            <p className="mt-1 text-xs text-sky-700">
              {needsRegeneration
                ? "Variation options changed. Regenerate to apply the new option/value set and refresh the valid combinations."
                : "Only checked new combinations are generated. They start inactive with zero stock so you can safely edit SKU, prices, images and stock before activation."}
            </p>
          </div>
          <Button
            type="button"
            size="lg"
            onClick={generate}
            disabled={saving || (!selectedMissing.length && !needsRegeneration)}
            className={needsRegeneration ? "ring-2 ring-amber-400 ring-offset-2" : undefined}
          >
            <Plus className="mr-2 h-4 w-4" />
            {saving
              ? "Generating…"
              : needsRegeneration && !selectedMissing.length
                ? "Regenerate Variations"
                : `Generate ${selectedMissing.length || ""} Variations`}
          </Button>
        </div>
      </div>

      {draftOnly && (
        <p className="text-xs text-slate-500">These changes stay as a draft until you save the variation.</p>
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition ${
        active ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}

function VariantIdentity({ row }: { row: Variant }) {
  return (
    <div className="min-w-[170px]">
      <div className="font-medium text-slate-900">{variantName(row)}</div>

      <div className="mt-0.5 font-mono text-xs text-slate-500">{row.sku}</div>
    </div>
  );
}

function NumberInput({
  value,
  onChange,
  placeholder,
}: {
  value: number | null;
  onChange: (value: number | null) => void;
  placeholder?: string;
}) {
  return (
    <Input
      type="number"
      step="any"
      className="w-[80px] min-w-[80px] text-right"
      value={value ?? ""}
      placeholder={placeholder}
      onChange={(e) => onChange(toNumber(e.target.value))}
    />
  );
}

function DimensionField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number | null;
  onChange: (value: number | null) => void;
}) {
  return (
    <label>
      <FieldTitle>{label}</FieldTitle>

      <Input
        type="number"
        step="any"
        className="mt-1"
        value={value ?? ""}
        onChange={(e) => onChange(toNumber(e.target.value))}
      />
    </label>
  );
}

function Calculated({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-w-[90px] rounded-md bg-slate-50 px-3 py-2 text-right text-sm text-slate-700">{children}</div>
  );
}

function FieldTitle({ children }: { children: React.ReactNode }) {
  return <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{children}</div>;
}

function Th({ children, className, ...props }: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th className={`whitespace-nowrap px-3 py-3 font-semibold ${className ?? ""}`} {...props}>
      {children}
    </th>
  );
}

function Td({ children, className }: { children: React.ReactNode; className?: string }) {
  return <td className={`align-middle px-3 py-3 ${className ?? ""}`}>{children}</td>;
}

/** Frozen first two columns (Variation + SKU) for wide admin tables. */
const FREEZE_1 = "sticky left-0 z-20 w-[240px] min-w-[240px] max-w-[240px] bg-white";
const FREEZE_2 = "sticky left-[240px] z-20 w-[220px] min-w-[220px] max-w-[220px] bg-white border-r border-slate-200 shadow-[2px_0_4px_-2px_rgba(0,0,0,0.12)]";

function EmptyVariants() {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
      No variants yet. Click <strong>Add Variant</strong> first.
    </div>
  );
}

const SEGMENT_FIELDS = [
  { key: "available_customer", label: "C", title: "Visible to Customers" },
  { key: "available_retailer", label: "R", title: "Visible to Retailers" },
  { key: "available_distributor", label: "D", title: "Visible to Distributors" },
] as const;

/** Simple per-variation availability switches for each buyer type. */
function SegmentToggles({
  row,
  updateRow,
}: {
  row: Variant;
  updateRow: (id: string, patch: Partial<Variant>) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      {SEGMENT_FIELDS.map((segment) => {
        const on = row[segment.key] !== false;
        return (
          <button
            key={segment.key}
            type="button"
            title={segment.title}
            aria-label={segment.title}
            aria-pressed={on}
            onClick={() => updateRow(row.id, { [segment.key]: !on } as Partial<Variant>)}
            className={
              "h-7 w-7 rounded-full border text-xs font-semibold transition " +
              (on ? "border-sky-300 bg-sky-100 text-sky-800" : "border-slate-200 bg-white text-slate-400 line-through")
            }
          >
            {segment.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Retailer / distributor price table. Independent MRP and selling price per
 * account type. Blank private-channel prices remain unset and never inherit customer pricing.
 * Stock is shared and shown read-only here.
 */
function SegmentPriceTable({
  rows,
  updateRow,
  segment,
  editRow,
  removeRow,
}: {
  rows: Variant[];
  updateRow: (id: string, patch: Partial<Variant>) => void;
  segment: PriceSegment;
  editRow: (row: Variant) => void;
  removeRow: (row: Variant) => void;
}) {
  const { label, mrpKey, priceKey, stockKey, packSizeKey } = SEGMENT_PRICE_FIELDS[segment];
  const moqKey = BUYER_MOQ_FIELDS[segment];

  const changePackSize = (row: Variant, raw: string) => {
    if (raw === "") {
      updateRow(row.id, { [packSizeKey]: null } as Partial<Variant>);
      return;
    }
    const value = Number(raw);
    if (!Number.isInteger(value) || value < 1) return;
    updateRow(row.id, { [packSizeKey]: value } as Partial<Variant>);
  };

  const effectiveMrp = (row: Variant) => Number((row[mrpKey] as number | null) ?? 0);

  const changeMrp = (row: Variant, raw: string) => {
    if (raw === "") {
      updateRow(row.id, { [mrpKey]: null } as Partial<Variant>);
      return;
    }
    const mrp = Number(raw);
    if (!Number.isFinite(mrp) || mrp < 0) return;
    const patch: Record<string, unknown> = { [mrpKey]: mrp };
    const discount = segmentDiscount(row, segment);
    if (discount > 0) patch[priceKey] = roundMoney(mrp - (mrp * discount) / 100);
    updateRow(row.id, patch as Partial<Variant>);
  };

  const changeDiscount = (row: Variant, raw: string) => {
    if (raw === "") {
      if (segment === "customer") updateRow(row.id, { discount_pct: 0 });
      return;
    }
    const entered = Number(raw);
    if (!Number.isFinite(entered)) return;
    const discount = clampPct(entered);
    const mrp = effectiveMrp(row);
    const patch: Record<string, unknown> = {};
    if (segment === "customer") patch.discount_pct = discount;
    if (mrp > 0) patch[priceKey] = roundMoney(mrp - (mrp * discount) / 100);
    if (!Object.keys(patch).length) return;
    updateRow(row.id, patch as Partial<Variant>);
  };

  const changePrice = (row: Variant, raw: string) => {
    if (raw === "") {
      updateRow(row.id, { [priceKey]: null } as Partial<Variant>);
      return;
    }
    const price = Number(raw);
    if (!Number.isFinite(price) || price < 0) return;
    const patch: Record<string, unknown> = { [priceKey]: price };
    const mrp = effectiveMrp(row);
    if (segment === "customer" && mrp > 0) {
      patch.discount_pct = Number(clampPct(((mrp - price) / mrp) * 100).toFixed(2));
    }
    updateRow(row.id, patch as Partial<Variant>);
  };

  const changeStock = (row: Variant, raw: string) => {
    if (raw === "") {
      updateRow(row.id, { [stockKey]: null } as Partial<Variant>);
      return;
    }
    const value = Number(raw);
    if (!Number.isInteger(value) || value < 0) return;
    updateRow(row.id, { [stockKey]: value } as Partial<Variant>);
  };

  const copyDown = (index: number, build: (source: Variant, target: Variant) => Partial<Variant>) => {
    const source = rows[index];
    if (!source) return;
    for (const row of rows.slice(index + 1)) updateRow(row.id, build(source, row));
    toast.success("Copied to all variations below.");
  };

  const CopyButton = ({ title, onClick, visible }: { title: string; onClick: () => void; visible: boolean }) =>
    visible ? (
      <button
        type="button"
        title={title}
        aria-label={title}
        onClick={onClick}
        className="shrink-0 rounded-md p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-800"
      >
        <Copy className="h-3.5 w-3.5" />
      </button>
    ) : null;

  return (
    <div className="space-y-5">
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">{label} Price &amp; Stock</h2>
          <p className="mt-1 text-xs text-slate-500">
            {segment === "customer"
              ? "Prices shown on the public website. Retailer and distributor pricing is never changed from here."
              : `Only approved ${label.toLowerCase()} accounts see these prices. These values are independent from customer pricing; a blank field remains unset. Customer pricing is never changed from here.`}{" "}
            Weight and dimensions are managed in the Weight &amp; Dimensions tab, and commission in the Commission
            section.
          </p>
        </div>

        <BulkPriceByOption rows={rows} updateRow={updateRow} segment={segment} />
      </section>

      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-slate-950">{label} Product Variations</h3>
            <div className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600">
              {rows.length} Variation{rows.length === 1 ? "" : "s"}
            </div>
          </div>
        </div>

        <div className="scrollbar-visible max-h-[70vh] overflow-auto overscroll-contain" tabIndex={0} role="region" aria-label={`${label} price and stock table`}>
          <table className="w-full min-w-[900px] border-collapse text-sm">
            <thead className="sticky top-0 z-30 bg-white shadow-sm">
              <tr className="border-b border-slate-200 bg-white text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <Th className={FREEZE_1}>Variation</Th>
                <Th className={FREEZE_2}>SKU</Th>
                <Th>MOQ (PCs)</Th>
                <Th>MRP</Th>
                <Th>Discount %</Th>
                <Th>Price</Th>
                <Th>Stock</Th>
                <Th>Pack Size</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => {
                const hasRowsBelow = index < rows.length - 1;
                const discount = segmentDiscount(row, segment);
                return (
                  <tr key={row.id} className="border-t border-slate-200 align-middle transition-colors hover:bg-slate-50/70">
                    <Td className={FREEZE_1}>
                      <div className="min-w-[210px] max-w-[280px]">
                        <VariantIdentity row={row} />
                      </div>
                    </Td>
                    <Td className={FREEZE_2}>
                      <div className="min-w-[180px] max-w-[250px] break-all font-mono text-xs font-medium text-slate-700">
                        {row.sku}
                      </div>
                    </Td>
                    <Td>
                      <Input type="number" min="1" step="1" inputMode="numeric"
                        aria-label={`${label} MOQ for ${row.sku}`}
                        value={row[moqKey] ?? ""}
                        className="h-9 w-24"
                        onChange={event => {
                          const patch = buyerMoqPatch(segment, event.target.value);
                          if (patch) updateRow(row.id, patch);
                        }} />
                    </Td>
                    <Td>
                      <div className="flex min-w-[105px] items-center gap-1">
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          inputMode="decimal"
                          value={(row[mrpKey] as number | null) ?? ""}
                          placeholder={`${label} MRP`}
                          onChange={(event) => changeMrp(row, event.target.value)}
                          className="h-9 w-[72px] min-w-[72px] px-2 text-xs"
                        />
                        <CopyButton
                          visible={hasRowsBelow}
                          title="Copy MRP to all rows below"
                          onClick={() =>
                            copyDown(index, (source) => ({ [mrpKey]: source[mrpKey] }) as Partial<Variant>)
                          }
                        />
                      </div>
                    </Td>
                    <Td>
                      <div className="flex min-w-[112px] items-center gap-1">
                        <div className="relative w-[76px] min-w-[76px]">
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            step="0.01"
                            inputMode="decimal"
                            value={segment === "customer" ? (row.discount_pct ?? 0) : discount || ""}
                            placeholder="0.00"
                            onChange={(event) => changeDiscount(row, event.target.value)}
                            className="h-9 px-2 pr-6 text-xs"
                          />
                          <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                            %
                          </span>
                        </div>
                        <CopyButton
                          visible={hasRowsBelow}
                          title="Copy discount to all rows below"
                          onClick={() =>
                            copyDown(index, (source, target) => {
                              const pct = segmentDiscount(source, segment);
                              const mrp = Number(
                                (target[mrpKey] as number | null) ?? 0,
                              );
                              const patch: Record<string, unknown> = {};
                              if (segment === "customer") patch.discount_pct = pct;
                              if (mrp > 0) patch[priceKey] = roundMoney(mrp - (mrp * pct) / 100);
                              return patch as Partial<Variant>;
                            })
                          }
                        />
                      </div>
                    </Td>
                    <Td>
                      <div className="flex min-w-[125px] items-center gap-1">
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          inputMode="decimal"
                          value={(row[priceKey] as number | null) ?? ""}
                          placeholder={`${label} Price`}
                          onChange={(event) => changePrice(row, event.target.value)}
                          className="h-9 w-[88px] min-w-[88px]"
                        />
                        <CopyButton
                          visible={hasRowsBelow}
                          title="Copy price to all rows below"
                          onClick={() =>
                            copyDown(index, (source) => ({ [priceKey]: source[priceKey] }) as Partial<Variant>)
                          }
                        />
                      </div>
                    </Td>
                    <Td>
                      <div className="flex min-w-[92px] items-center gap-1">
                        <Input
                          type="number"
                          min="0"
                          step="1"
                          inputMode="numeric"
                          value={(row[stockKey] as number | null) ?? ""}
                          placeholder="0"
                          onChange={(event) => changeStock(row, event.target.value)}
                          className="h-9 w-[60px] min-w-[60px] px-2 text-xs"
                        />
                        <CopyButton
                          visible={hasRowsBelow}
                          title="Copy stock to all rows below"
                          onClick={() => copyDown(index, (source) => ({ [stockKey]: source[stockKey] }) as Partial<Variant>)}
                        />
                      </div>
                    </Td>
                    <Td>
                      <div className="flex min-w-[92px] items-center gap-1">
                        <Input
                          type="number"
                          min="1"
                          step="1"
                          inputMode="numeric"
                          aria-label={`${label} pack size for ${row.sku}`}
                          value={(row[packSizeKey] as number | null) ?? ""}
                          placeholder="1"
                          onChange={(event) => changePackSize(row, event.target.value)}
                          className="h-9 w-[60px] min-w-[60px] px-2 text-xs"
                        />
                        <CopyButton
                          visible={hasRowsBelow}
                          title="Copy pack size to all rows below"
                          onClick={() => copyDown(index, (source) => ({ [packSizeKey]: source[packSizeKey] }) as Partial<Variant>)}
                        />
                      </div>
                    </Td>
                    <Td>
                      <div className="flex min-w-[150px] items-center gap-2">
                        <Button type="button" size="sm" variant="outline" onClick={() => editRow(row)}>
                          <Pencil className="h-4 w-4" /> Edit
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="destructive"
                          aria-label={`Delete variation ${row.sku}`}
                          title="Delete variation"
                          onClick={() => removeRow(row)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500">
          Stock shown here belongs to the selected account type and is counted in pieces.
          {segment === "customer" ? "" : " Blank private-channel price or MRP remains unset and does not inherit customer pricing."}
        </div>
      </section>
    </div>
  );
}
