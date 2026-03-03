import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface StockMovement {
    id: bigint;
    note: string;
    productId: bigint;
    productName: string;
    movementType: string;
    timestamp: bigint;
    quantity: bigint;
}
export interface Product {
    id: bigint;
    sku: string;
    status: string;
    purchasePrice: number;
    name: string;
    createdAt: bigint;
    color: string;
    size: string;
    sellingPrice: number;
    description: string;
    minStock: bigint;
    stock: bigint;
    category: string;
    brand: string;
}
export interface backendInterface {
    addProduct(name: string, sku: string, category: string, brand: string, color: string, size: string, purchasePrice: number, sellingPrice: number, stock: bigint, minStock: bigint, description: string): Promise<bigint>;
    deleteProduct(id: bigint): Promise<void>;
    getAllProducts(): Promise<Array<Product>>;
    getAllStockMovements(): Promise<Array<StockMovement>>;
    getMovementsByProduct(productId: bigint): Promise<Array<StockMovement>>;
    getProduct(id: bigint): Promise<Product | null>;
    initializeSampleData(): Promise<void>;
    searchProducts(keyword: string | null, category: string | null, brand: string | null, size: string | null, color: string | null, status: string | null): Promise<Array<Product>>;
    stockIn(productId: bigint, quantity: bigint, note: string): Promise<void>;
    stockOut(productId: bigint, quantity: bigint, note: string): Promise<void>;
    updateProduct(id: bigint, name: string, sku: string, category: string, brand: string, color: string, size: string, purchasePrice: number, sellingPrice: number, stock: bigint, minStock: bigint, description: string, status: string): Promise<void>;
}
