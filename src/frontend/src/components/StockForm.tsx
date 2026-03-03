import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  CheckCircle,
  Loader2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAllProducts, useStockIn, useStockOut } from "../hooks/useQueries";
import { formatCNY } from "../utils/format";

interface StockFormProps {
  type: "in" | "out";
}

export default function StockForm({ type }: StockFormProps) {
  const [productId, setProductId] = useState<string>("");
  const [quantity, setQuantity] = useState<string>("");
  const [note, setNote] = useState<string>("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [success, setSuccess] = useState(false);

  const { data: products = [] } = useAllProducts();
  const stockInMutation = useStockIn();
  const stockOutMutation = useStockOut();
  const isPending = stockInMutation.isPending || stockOutMutation.isPending;

  // Only show active products
  const activeProducts = products.filter((p) => p.status === "active");

  const selectedProduct = products.find((p) => p.id.toString() === productId);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!productId) newErrors.product = "请选择商品";
    const qty = Number(quantity);
    if (!quantity || Number.isNaN(qty) || qty < 1) {
      newErrors.quantity = "请输入有效数量（至少 1）";
    } else if (
      type === "out" &&
      selectedProduct &&
      qty > Number(selectedProduct.stock)
    ) {
      newErrors.quantity = `出库数量不能超过当前库存 (${Number(selectedProduct.stock)})`;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !selectedProduct) return;

    try {
      const data = {
        productId: selectedProduct.id,
        quantity: Number(quantity),
        note: note.trim(),
      };

      if (type === "in") {
        await stockInMutation.mutateAsync(data);
        toast.success(`成功入库 ${quantity} 件 "${selectedProduct.name}"`);
      } else {
        await stockOutMutation.mutateAsync(data);
        toast.success(`成功出库 ${quantity} 件 "${selectedProduct.name}"`);
      }

      setSuccess(true);
      // Reset form after brief delay
      setTimeout(() => {
        setProductId("");
        setQuantity("");
        setNote("");
        setErrors({});
        setSuccess(false);
      }, 2500);
    } catch {
      toast.error(
        type === "in" ? "入库操作失败，请重试" : "出库操作失败，请重试",
      );
    }
  };

  const isIn = type === "in";
  const title = isIn ? "入库操作" : "出库操作";
  const Icon = isIn ? ArrowDownToLine : ArrowUpFromLine;
  const iconColor = isIn ? "text-success" : "text-destructive";
  const iconBg = isIn ? "bg-success/10" : "bg-destructive/10";

  return (
    <div className="space-y-5 animate-fade-in max-w-xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className={`p-2.5 rounded-lg ${iconBg}`}>
          <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">{title}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {isIn ? "记录商品入库数量" : "记录商品出库数量"}
          </p>
        </div>
      </div>

      {/* Success state */}
      {success && (
        <div
          className="flex items-center gap-3 p-4 rounded-lg border border-success/30 bg-success/8"
          data-ocid={
            isIn ? "stock_in.success_state" : "stock_out.success_state"
          }
        >
          <CheckCircle className="w-5 h-5 text-success flex-shrink-0" />
          <p className="text-sm font-medium text-success">
            {isIn ? "入库成功！库存已更新。" : "出库成功！库存已更新。"}
          </p>
        </div>
      )}

      <Card className="shadow-card">
        <CardContent className="pt-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Product select */}
            <div className="space-y-1.5">
              <Label>
                选择商品 <span className="text-destructive">*</span>
              </Label>
              <Select
                value={productId}
                onValueChange={(v) => {
                  setProductId(v);
                  if (errors.product)
                    setErrors((prev) => ({ ...prev, product: "" }));
                }}
              >
                <SelectTrigger
                  className={errors.product ? "border-destructive" : ""}
                  data-ocid={
                    isIn
                      ? "stock_in.product.select"
                      : "stock_out.product.select"
                  }
                >
                  <SelectValue placeholder="请选择商品..." />
                </SelectTrigger>
                <SelectContent>
                  {activeProducts.map((p) => (
                    <SelectItem key={p.id.toString()} value={p.id.toString()}>
                      <span className="font-medium">{p.name}</span>
                      <span className="ml-2 text-muted-foreground text-xs">
                        (当前库存: {Number(p.stock)})
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.product && (
                <p className="text-xs text-destructive">{errors.product}</p>
              )}
            </div>

            {/* Selected product info */}
            {selectedProduct && (
              <div className="rounded-md border border-border bg-muted/40 p-3 grid grid-cols-3 gap-3 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">当前库存</p>
                  <p className="font-bold font-mono text-base mt-0.5">
                    {Number(selectedProduct.stock)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">进价</p>
                  <p className="font-mono mt-0.5">
                    {formatCNY(selectedProduct.purchasePrice)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">售价</p>
                  <p className="font-mono mt-0.5 text-success">
                    {formatCNY(selectedProduct.sellingPrice)}
                  </p>
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="space-y-1.5">
              <Label htmlFor="qty">
                {isIn ? "入库数量" : "出库数量"}{" "}
                <span className="text-destructive">*</span>
              </Label>
              <Input
                id="qty"
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(e) => {
                  setQuantity(e.target.value);
                  if (errors.quantity)
                    setErrors((prev) => ({ ...prev, quantity: "" }));
                }}
                placeholder="请输入数量"
                className={`font-mono ${errors.quantity ? "border-destructive" : ""}`}
                data-ocid={
                  isIn ? "stock_in.quantity.input" : "stock_out.quantity.input"
                }
              />
              {errors.quantity && (
                <p className="text-xs text-destructive">{errors.quantity}</p>
              )}
            </div>

            {/* Note */}
            <div className="space-y-1.5">
              <Label htmlFor="note">备注 (可选)</Label>
              <Textarea
                id="note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={isIn ? "例：供应商补货" : "例：线上订单出库"}
                rows={2}
                className="resize-none"
              />
            </div>

            {/* Preview */}
            {selectedProduct &&
              quantity &&
              !Number.isNaN(Number(quantity)) &&
              Number(quantity) > 0 && (
                <div
                  className={`rounded-md p-3 text-sm ${isIn ? "bg-success/8 border border-success/20" : "bg-destructive/8 border border-destructive/20"}`}
                >
                  <p
                    className={`font-medium ${isIn ? "text-success" : "text-destructive"}`}
                  >
                    操作预览：
                  </p>
                  <p className="text-muted-foreground mt-1">
                    {selectedProduct.name} 库存将从{" "}
                    <strong className="text-foreground">
                      {Number(selectedProduct.stock)}
                    </strong>{" "}
                    变为{" "}
                    <strong
                      className={isIn ? "text-success" : "text-destructive"}
                    >
                      {isIn
                        ? Number(selectedProduct.stock) + Number(quantity)
                        : Number(selectedProduct.stock) - Number(quantity)}
                    </strong>
                  </p>
                </div>
              )}

            <Button
              type="submit"
              disabled={isPending || success}
              className={`w-full gap-2 mt-2 ${!isIn ? "bg-destructive hover:bg-destructive/90 text-destructive-foreground" : ""}`}
              data-ocid={
                isIn ? "stock_in.submit_button" : "stock_out.submit_button"
              }
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {isIn ? "入库处理中..." : "出库处理中..."}
                </>
              ) : (
                <>
                  <Icon className="w-4 h-4" />
                  {isIn ? "确认入库" : "确认出库"}
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
