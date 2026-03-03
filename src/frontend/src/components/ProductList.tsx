import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Package, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import type { PageName } from "../App";
import { useDeleteProduct, useSearchProducts } from "../hooks/useQueries";
import type { Product } from "../hooks/useQueries";
import { CATEGORIES, SIZES, formatCNY } from "../utils/format";

interface ProductListProps {
  navigate: (page: PageName, data?: Record<string, unknown>) => void;
}

export default function ProductList({ navigate }: ProductListProps) {
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [brand, setBrand] = useState("");
  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const { data: products = [], isLoading } = useSearchProducts({
    keyword: keyword || null,
    category,
    brand: brand || null,
    size,
    color: color || null,
    status,
  });

  const deleteMutation = useDeleteProduct();

  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(`商品 "${deleteTarget.name}" 已删除`);
      setDeleteTarget(null);
    } catch {
      toast.error("删除失败，请重试");
    }
  }, [deleteTarget, deleteMutation]);

  const clearFilters = () => {
    setKeyword("");
    setCategory(null);
    setBrand("");
    setSize(null);
    setColor("");
    setStatus(null);
  };

  const hasFilters = keyword || category || brand || size || color || status;

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">商品列表</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isLoading ? "加载中..." : `共 ${products.length} 件商品`}
          </p>
        </div>
        <Button
          onClick={() => navigate("add_product")}
          className="gap-2"
          data-ocid="nav.add_product.link"
        >
          <Plus className="w-4 h-4" />
          添加商品
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-card border border-border rounded-lg p-4 space-y-3">
        <div className="flex flex-wrap gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="按名称 / SKU 搜索..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="pl-9"
              data-ocid="products.search_input"
            />
          </div>

          {/* Category */}
          <Select
            value={category ?? "all"}
            onValueChange={(v) => setCategory(v === "all" ? null : v)}
          >
            <SelectTrigger
              className="w-[140px]"
              data-ocid="products.category.select"
            >
              <SelectValue placeholder="类别" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类别</SelectItem>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Brand */}
          <Input
            placeholder="品牌"
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="w-[120px]"
            data-ocid="products.brand_input"
          />

          {/* Size */}
          <Select
            value={size ?? "all"}
            onValueChange={(v) => setSize(v === "all" ? null : v)}
          >
            <SelectTrigger
              className="w-[110px]"
              data-ocid="products.size.select"
            >
              <SelectValue placeholder="尺码" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部尺码</SelectItem>
              {SIZES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Color */}
          <Input
            placeholder="颜色"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="w-[110px]"
            data-ocid="products.color_input"
          />

          {/* Status */}
          <Select
            value={status ?? "all"}
            onValueChange={(v) => setStatus(v === "all" ? null : v)}
          >
            <SelectTrigger
              className="w-[110px]"
              data-ocid="products.status.select"
            >
              <SelectValue placeholder="状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="active">在售</SelectItem>
              <SelectItem value="inactive">下架</SelectItem>
            </SelectContent>
          </Select>

          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="text-muted-foreground"
            >
              清除筛选
            </Button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden shadow-card">
        <div className="overflow-x-auto" data-ocid="products.table">
          {isLoading ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="py-16 text-center" data-ocid="products.empty_state">
              <Package className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">
                {hasFilters
                  ? "没有符合筛选条件的商品"
                  : '暂无商品，点击"添加商品"开始'}
              </p>
              {hasFilters && (
                <Button
                  variant="link"
                  size="sm"
                  onClick={clearFilters}
                  className="mt-2"
                >
                  清除筛选条件
                </Button>
              )}
            </div>
          ) : (
            <Table className="data-table">
              <TableHeader>
                <TableRow className="border-b border-border bg-muted/40">
                  <TableHead className="pl-4">商品名称</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>类别</TableHead>
                  <TableHead>品牌</TableHead>
                  <TableHead>颜色</TableHead>
                  <TableHead>尺码</TableHead>
                  <TableHead className="text-right">进价</TableHead>
                  <TableHead className="text-right">售价</TableHead>
                  <TableHead className="text-center">库存</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right pr-4">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product, index) => {
                  const isLow =
                    Number(product.stock) <= Number(product.minStock);
                  return (
                    <TableRow
                      key={product.id.toString()}
                      data-ocid={`products.item.${index + 1}`}
                    >
                      <TableCell className="pl-4">
                        <div>
                          <p className="font-medium text-foreground">
                            {product.name}
                          </p>
                          {product.description && (
                            <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                              {product.description}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {product.sku}
                      </TableCell>
                      <TableCell className="text-sm">
                        {product.category}
                      </TableCell>
                      <TableCell className="text-sm">{product.brand}</TableCell>
                      <TableCell className="text-sm">{product.color}</TableCell>
                      <TableCell>
                        <span className="badge-muted">{product.size}</span>
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {formatCNY(product.purchasePrice)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm text-success">
                        {formatCNY(product.sellingPrice)}
                      </TableCell>
                      <TableCell className="text-center">
                        <span
                          className={`font-bold font-mono text-sm ${isLow ? "text-destructive" : "text-foreground"}`}
                        >
                          {Number(product.stock)}
                          {isLow && <span className="ml-1 text-xs">⚠</span>}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span
                          className={
                            product.status === "active"
                              ? "badge-success"
                              : "badge-muted"
                          }
                        >
                          {product.status === "active" ? "在售" : "下架"}
                        </span>
                      </TableCell>
                      <TableCell className="text-right pr-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-foreground"
                            onClick={() =>
                              navigate("edit_product", {
                                productId: product.id,
                              })
                            }
                            data-ocid={`products.edit_button.${index + 1}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => setDeleteTarget(product)}
                            data-ocid={`products.delete_button.${index + 1}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </div>
      </div>

      {/* Delete confirmation dialog */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent data-ocid="delete.dialog">
          <DialogHeader>
            <DialogTitle>确认删除商品</DialogTitle>
            <DialogDescription>
              确认删除商品 <strong>"{deleteTarget?.name}"</strong>
              ？此操作不可撤销。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              data-ocid="delete.cancel_button"
            >
              取消
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              data-ocid="delete.confirm_button"
            >
              {deleteMutation.isPending ? "删除中..." : "确认删除"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
