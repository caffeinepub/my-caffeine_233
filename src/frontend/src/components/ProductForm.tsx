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
import { ArrowLeft, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { PageName } from "../App";
import {
  useAddProduct,
  useAllProducts,
  useUpdateProduct,
} from "../hooks/useQueries";
import { CATEGORIES, SIZES, STATUSES } from "../utils/format";

interface ProductFormProps {
  mode: "add" | "edit";
  productId?: bigint;
  navigate: (page: PageName, data?: Record<string, unknown>) => void;
}

const INITIAL_FORM = {
  name: "",
  sku: "",
  category: "",
  brand: "",
  color: "",
  size: "",
  purchasePrice: "",
  sellingPrice: "",
  stock: "",
  minStock: "5",
  description: "",
  status: "active",
};

export default function ProductForm({
  mode,
  productId,
  navigate,
}: ProductFormProps) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: products = [] } = useAllProducts();
  const addMutation = useAddProduct();
  const updateMutation = useUpdateProduct();
  const isPending = addMutation.isPending || updateMutation.isPending;

  // Load existing product for edit mode
  useEffect(() => {
    if (mode === "edit" && productId) {
      const product = products.find((p) => p.id === productId);
      if (product) {
        setForm({
          name: product.name,
          sku: product.sku,
          category: product.category,
          brand: product.brand,
          color: product.color,
          size: product.size,
          purchasePrice: product.purchasePrice.toString(),
          sellingPrice: product.sellingPrice.toString(),
          stock: Number(product.stock).toString(),
          minStock: Number(product.minStock).toString(),
          description: product.description,
          status: product.status,
        });
      }
    }
  }, [mode, productId, products]);

  const update =
    (field: string) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
      if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
    };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.name.trim()) newErrors.name = "请输入商品名称";
    if (!form.sku.trim()) newErrors.sku = "请输入 SKU 编码";
    if (!form.category) newErrors.category = "请选择类别";
    if (!form.brand.trim()) newErrors.brand = "请输入品牌";
    if (!form.color.trim()) newErrors.color = "请输入颜色";
    if (!form.size) newErrors.size = "请选择尺码";
    if (!form.purchasePrice || Number.isNaN(Number(form.purchasePrice)))
      newErrors.purchasePrice = "请输入有效进价";
    if (!form.sellingPrice || Number.isNaN(Number(form.sellingPrice)))
      newErrors.sellingPrice = "请输入有效售价";
    if (
      !form.stock ||
      Number.isNaN(Number(form.stock)) ||
      Number(form.stock) < 0
    )
      newErrors.stock = "请输入有效库存数量";
    if (
      !form.minStock ||
      Number.isNaN(Number(form.minStock)) ||
      Number(form.minStock) < 0
    )
      newErrors.minStock = "请输入有效最低库存";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      if (mode === "add") {
        await addMutation.mutateAsync({
          name: form.name,
          sku: form.sku,
          category: form.category,
          brand: form.brand,
          color: form.color,
          size: form.size,
          purchasePrice: Number(form.purchasePrice),
          sellingPrice: Number(form.sellingPrice),
          stock: Number(form.stock),
          minStock: Number(form.minStock),
          description: form.description,
        });
        toast.success("商品添加成功！");
      } else if (productId) {
        await updateMutation.mutateAsync({
          id: productId,
          name: form.name,
          sku: form.sku,
          category: form.category,
          brand: form.brand,
          color: form.color,
          size: form.size,
          purchasePrice: Number(form.purchasePrice),
          sellingPrice: Number(form.sellingPrice),
          stock: Number(form.stock),
          minStock: Number(form.minStock),
          description: form.description,
          status: form.status,
        });
        toast.success("商品更新成功！");
      }
      navigate("products");
    } catch {
      toast.error(
        mode === "add" ? "添加商品失败，请重试" : "更新商品失败，请重试",
      );
    }
  };

  const title = mode === "add" ? "添加商品" : "编辑商品";

  return (
    <div className="space-y-5 animate-fade-in max-w-3xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          onClick={() => navigate("products")}
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground">{title}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {mode === "add" ? "填写以下信息添加新商品" : "修改商品信息"}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          {/* Basic Info */}
          <Card className="shadow-card">
            <CardHeader className="pb-3 border-b border-border">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                基本信息
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Name */}
              <div className="space-y-1.5">
                <Label htmlFor="name">
                  商品名称 <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={update("name")}
                  placeholder="例：纯棉圆领T恤"
                  className={errors.name ? "border-destructive" : ""}
                  data-ocid="add_product.name.input"
                />
                {errors.name && (
                  <p className="text-xs text-destructive">{errors.name}</p>
                )}
              </div>

              {/* SKU */}
              <div className="space-y-1.5">
                <Label htmlFor="sku">
                  SKU / 编码 <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="sku"
                  value={form.sku}
                  onChange={update("sku")}
                  placeholder="例：TS-001-BLK-M"
                  className={`font-mono ${errors.sku ? "border-destructive" : ""}`}
                  data-ocid="add_product.sku.input"
                />
                {errors.sku && (
                  <p className="text-xs text-destructive">{errors.sku}</p>
                )}
              </div>

              {/* Category */}
              <div className="space-y-1.5">
                <Label>
                  类别 <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={form.category}
                  onValueChange={(v) => {
                    setForm((prev) => ({ ...prev, category: v }));
                    if (errors.category)
                      setErrors((prev) => ({ ...prev, category: "" }));
                  }}
                >
                  <SelectTrigger
                    className={errors.category ? "border-destructive" : ""}
                    data-ocid="add_product.category.select"
                  >
                    <SelectValue placeholder="选择类别" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.category && (
                  <p className="text-xs text-destructive">{errors.category}</p>
                )}
              </div>

              {/* Brand */}
              <div className="space-y-1.5">
                <Label htmlFor="brand">
                  品牌 <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="brand"
                  value={form.brand}
                  onChange={update("brand")}
                  placeholder="例：优衣库"
                  className={errors.brand ? "border-destructive" : ""}
                />
                {errors.brand && (
                  <p className="text-xs text-destructive">{errors.brand}</p>
                )}
              </div>

              {/* Color */}
              <div className="space-y-1.5">
                <Label htmlFor="color">
                  颜色 <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="color"
                  value={form.color}
                  onChange={update("color")}
                  placeholder="例：黑色"
                  className={errors.color ? "border-destructive" : ""}
                />
                {errors.color && (
                  <p className="text-xs text-destructive">{errors.color}</p>
                )}
              </div>

              {/* Size */}
              <div className="space-y-1.5">
                <Label>
                  尺码 <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={form.size}
                  onValueChange={(v) => {
                    setForm((prev) => ({ ...prev, size: v }));
                    if (errors.size)
                      setErrors((prev) => ({ ...prev, size: "" }));
                  }}
                >
                  <SelectTrigger
                    className={errors.size ? "border-destructive" : ""}
                  >
                    <SelectValue placeholder="选择尺码" />
                  </SelectTrigger>
                  <SelectContent>
                    {SIZES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.size && (
                  <p className="text-xs text-destructive">{errors.size}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Pricing & Stock */}
          <Card className="shadow-card">
            <CardHeader className="pb-3 border-b border-border">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                价格 &amp; 库存
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
              {/* Purchase Price */}
              <div className="space-y-1.5">
                <Label htmlFor="purchasePrice">
                  进价 (¥) <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="purchasePrice"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.purchasePrice}
                  onChange={update("purchasePrice")}
                  placeholder="0.00"
                  className={`font-mono ${errors.purchasePrice ? "border-destructive" : ""}`}
                />
                {errors.purchasePrice && (
                  <p className="text-xs text-destructive">
                    {errors.purchasePrice}
                  </p>
                )}
              </div>

              {/* Selling Price */}
              <div className="space-y-1.5">
                <Label htmlFor="sellingPrice">
                  售价 (¥) <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="sellingPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.sellingPrice}
                  onChange={update("sellingPrice")}
                  placeholder="0.00"
                  className={`font-mono ${errors.sellingPrice ? "border-destructive" : ""}`}
                />
                {errors.sellingPrice && (
                  <p className="text-xs text-destructive">
                    {errors.sellingPrice}
                  </p>
                )}
              </div>

              {/* Stock */}
              <div className="space-y-1.5">
                <Label htmlFor="stock">
                  库存数量 <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="stock"
                  type="number"
                  min="0"
                  step="1"
                  value={form.stock}
                  onChange={update("stock")}
                  placeholder="0"
                  className={`font-mono ${errors.stock ? "border-destructive" : ""}`}
                />
                {errors.stock && (
                  <p className="text-xs text-destructive">{errors.stock}</p>
                )}
              </div>

              {/* Min Stock */}
              <div className="space-y-1.5">
                <Label htmlFor="minStock">
                  最低库存 <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="minStock"
                  type="number"
                  min="0"
                  step="1"
                  value={form.minStock}
                  onChange={update("minStock")}
                  placeholder="5"
                  className={`font-mono ${errors.minStock ? "border-destructive" : ""}`}
                />
                {errors.minStock && (
                  <p className="text-xs text-destructive">{errors.minStock}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Description & Status */}
          <Card className="shadow-card">
            <CardHeader className="pb-3 border-b border-border">
              <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                其他信息
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              {/* Description */}
              <div className="space-y-1.5">
                <Label htmlFor="description">描述 (可选)</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={update("description")}
                  placeholder="商品描述..."
                  rows={3}
                  className="resize-none"
                />
              </div>

              {/* Status - only in edit mode */}
              {mode === "edit" && (
                <div className="space-y-1.5">
                  <Label>状态</Label>
                  <Select
                    value={form.status}
                    onValueChange={(v) =>
                      setForm((prev) => ({ ...prev, status: v }))
                    }
                  >
                    <SelectTrigger className="w-[160px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Form actions */}
          <div className="flex items-center gap-3 pt-2">
            <Button
              type="submit"
              disabled={isPending}
              className="gap-2 min-w-[140px]"
              data-ocid={
                mode === "add"
                  ? "add_product.submit_button"
                  : "edit_product.submit_button"
              }
            >
              {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              {isPending
                ? "保存中..."
                : mode === "add"
                  ? "保存商品"
                  : "更新商品"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("products")}
              data-ocid={
                mode === "add"
                  ? "add_product.cancel_button"
                  : "edit_product.cancel_button"
              }
            >
              取消
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
