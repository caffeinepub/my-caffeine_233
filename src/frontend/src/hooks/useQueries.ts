import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Product, StockMovement } from "../backend.d.ts";
import { useActor } from "./useActor";

export type { Product, StockMovement };

// ─── Query keys ─────────────────────────────────────────────
export const QUERY_KEYS = {
  products: ["products"] as const,
  allMovements: ["movements"] as const,
  movementsByProduct: (id: bigint) => ["movements", id.toString()] as const,
} as const;

// ─── Products ────────────────────────────────────────────────
export function useAllProducts() {
  const { actor, isFetching } = useActor();
  return useQuery<Product[]>({
    queryKey: QUERY_KEYS.products,
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllProducts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSearchProducts(params: {
  keyword: string | null;
  category: string | null;
  brand: string | null;
  size: string | null;
  color: string | null;
  status: string | null;
}) {
  const { actor, isFetching } = useActor();

  return useQuery<Product[]>({
    queryKey: ["search", params],
    queryFn: async () => {
      if (!actor) return [];
      return actor.searchProducts(
        params.keyword,
        params.category,
        params.brand,
        params.size,
        params.color,
        params.status,
      );
    },
    enabled: !!actor && !isFetching,
    // Keep previous data while refetching with new filters
    placeholderData: (prev) => prev,
  });
}

// ─── Stock Movements ─────────────────────────────────────────
export function useAllMovements() {
  const { actor, isFetching } = useActor();
  return useQuery<StockMovement[]>({
    queryKey: QUERY_KEYS.allMovements,
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllStockMovements();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMovementsByProduct(productId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<StockMovement[]>({
    queryKey: productId
      ? QUERY_KEYS.movementsByProduct(productId)
      : ["movements-none"],
    queryFn: async () => {
      if (!actor || !productId) return [];
      return actor.getMovementsByProduct(productId);
    },
    enabled: !!actor && !isFetching && !!productId,
  });
}

// ─── Mutations ───────────────────────────────────────────────
export function useAddProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      name: string;
      sku: string;
      category: string;
      brand: string;
      color: string;
      size: string;
      purchasePrice: number;
      sellingPrice: number;
      stock: number;
      minStock: number;
      description: string;
    }) => {
      if (!actor) throw new Error("未连接到后端");
      return actor.addProduct(
        data.name,
        data.sku,
        data.category,
        data.brand,
        data.color,
        data.size,
        data.purchasePrice,
        data.sellingPrice,
        BigInt(data.stock),
        BigInt(data.minStock),
        data.description,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.products });
    },
  });
}

export function useUpdateProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      id: bigint;
      name: string;
      sku: string;
      category: string;
      brand: string;
      color: string;
      size: string;
      purchasePrice: number;
      sellingPrice: number;
      stock: number;
      minStock: number;
      description: string;
      status: string;
    }) => {
      if (!actor) throw new Error("未连接到后端");
      return actor.updateProduct(
        data.id,
        data.name,
        data.sku,
        data.category,
        data.brand,
        data.color,
        data.size,
        data.purchasePrice,
        data.sellingPrice,
        BigInt(data.stock),
        BigInt(data.minStock),
        data.description,
        data.status,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.products });
    },
  });
}

export function useDeleteProduct() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("未连接到后端");
      return actor.deleteProduct(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.products });
    },
  });
}

export function useStockIn() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      productId: bigint;
      quantity: number;
      note: string;
    }) => {
      if (!actor) throw new Error("未连接到后端");
      return actor.stockIn(data.productId, BigInt(data.quantity), data.note);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.products });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.allMovements });
    },
  });
}

export function useStockOut() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      productId: bigint;
      quantity: number;
      note: string;
    }) => {
      if (!actor) throw new Error("未连接到后端");
      return actor.stockOut(data.productId, BigInt(data.quantity), data.note);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.products });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.allMovements });
    },
  });
}

export function useInitSampleData() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("未连接到后端");
      return actor.initializeSampleData();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.products });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.allMovements });
    },
  });
}
