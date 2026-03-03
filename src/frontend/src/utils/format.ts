/**
 * Format a nanosecond bigint timestamp to a locale date string
 */
export function formatTimestamp(ts: bigint): string {
  return new Date(Number(ts) / 1_000_000).toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Format a number as CNY currency
 */
export function formatCNY(value: number): string {
  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: "CNY",
    minimumFractionDigits: 2,
  }).format(value);
}

/**
 * Format a number with thousands separator
 */
export function formatNumber(value: number | bigint): string {
  return new Intl.NumberFormat("zh-CN").format(Number(value));
}

/**
 * Status display mapping
 */
export function getStatusLabel(status: string): string {
  return status === "active" ? "在售" : "下架";
}

/**
 * Movement type display mapping
 */
export function getMovementTypeLabel(type: string): string {
  return type === "in" ? "入库" : "出库";
}

/**
 * Category display mapping
 */
export const CATEGORIES = [
  "T恤",
  "裤子",
  "连衣裙",
  "外套",
  "鞋子",
  "配件",
  "其他",
] as const;

export const SIZES = ["XS", "S", "M", "L", "XL", "XXL", "均码"] as const;

export const STATUSES = [
  { value: "active", label: "在售" },
  { value: "inactive", label: "下架" },
] as const;
