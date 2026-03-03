import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  DollarSign,
  Package,
  TrendingUp,
} from "lucide-react";
import { useMemo } from "react";
import type { PageName } from "../App";
import { useAllMovements, useAllProducts } from "../hooks/useQueries";
import { formatCNY, formatNumber, formatTimestamp } from "../utils/format";

interface DashboardProps {
  navigate: (page: PageName, data?: Record<string, unknown>) => void;
}

export default function Dashboard({ navigate }: DashboardProps) {
  const { data: products = [], isLoading: prodLoading } = useAllProducts();
  const { data: movements = [], isLoading: movLoading } = useAllMovements();

  const stats = useMemo(() => {
    const activeProducts = products.filter((p) => p.status === "active");
    const lowStock = products.filter(
      (p) => Number(p.stock) <= Number(p.minStock),
    );
    const totalValue = products.reduce(
      (sum, p) => sum + p.purchasePrice * Number(p.stock),
      0,
    );
    return { activeProducts, lowStock, totalValue };
  }, [products]);

  const recentMovements = useMemo(() => {
    return [...movements]
      .sort((a, b) => Number(b.timestamp) - Number(a.timestamp))
      .slice(0, 10);
  }, [movements]);

  const isLoading = prodLoading || movLoading;

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 rounded-lg" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">仪表板</h1>
        <p className="text-sm text-muted-foreground mt-1">
          库存总览 · 实时数据
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total products */}
        <Card className="shadow-card border-border hover:shadow-elevated transition-shadow">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  商品总数
                </p>
                <p className="text-3xl font-bold text-foreground mt-1.5">
                  {formatNumber(stats.activeProducts.length)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  共 {formatNumber(products.length)} 件 (含下架)
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-primary/10">
                <Package className="w-5 h-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Low stock alerts */}
        <Card className="shadow-card border-border hover:shadow-elevated transition-shadow">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  库存预警
                </p>
                <p
                  className={`text-3xl font-bold mt-1.5 ${stats.lowStock.length > 0 ? "text-destructive" : "text-foreground"}`}
                >
                  {formatNumber(stats.lowStock.length)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {stats.lowStock.length > 0
                    ? "件商品低于最低库存"
                    : "库存状态良好"}
                </p>
              </div>
              <div
                className={`p-2.5 rounded-lg ${stats.lowStock.length > 0 ? "bg-destructive/10" : "bg-success/10"}`}
              >
                <AlertTriangle
                  className={`w-5 h-5 ${stats.lowStock.length > 0 ? "text-destructive" : "text-success"}`}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Total inventory value */}
        <Card className="shadow-card border-border hover:shadow-elevated transition-shadow">
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  库存总价值
                </p>
                <p className="text-2xl font-bold text-foreground mt-1.5 font-mono">
                  {formatCNY(stats.totalValue)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">按进价计算</p>
              </div>
              <div className="p-2.5 rounded-lg bg-chart-1/10">
                <DollarSign className="w-5 h-5 text-chart-1" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Low stock alert table */}
      {stats.lowStock.length > 0 && (
        <Card className="shadow-card border-border">
          <CardHeader className="pb-3 border-b border-border">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-destructive" />
              <CardTitle className="text-base font-semibold">
                库存预警商品
              </CardTitle>
              <Badge className="badge-danger ml-auto">
                {stats.lowStock.length} 件
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div
              className="overflow-x-auto"
              data-ocid="dashboard.low_stock.table"
            >
              <Table className="data-table">
                <TableHeader>
                  <TableRow className="border-b border-border">
                    <TableHead className="pl-4">商品名称</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>类别</TableHead>
                    <TableHead className="text-center">当前库存</TableHead>
                    <TableHead className="text-center">最低库存</TableHead>
                    <TableHead>状态</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.lowStock.map((product) => (
                    <TableRow
                      key={product.id.toString()}
                      className="cursor-pointer"
                      onClick={() =>
                        navigate("edit_product", { productId: product.id })
                      }
                    >
                      <TableCell className="pl-4 font-medium">
                        {product.name}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {product.sku}
                      </TableCell>
                      <TableCell>{product.category}</TableCell>
                      <TableCell className="text-center">
                        <span className="font-bold text-destructive">
                          {Number(product.stock)}
                        </span>
                      </TableCell>
                      <TableCell className="text-center text-muted-foreground">
                        {Number(product.minStock)}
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
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent movements */}
      <Card className="shadow-card border-border">
        <CardHeader className="pb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" />
            <CardTitle className="text-base font-semibold">
              最近库存动态
            </CardTitle>
            <span className="text-xs text-muted-foreground ml-auto">
              最近 10 条记录
            </span>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {recentMovements.length === 0 ? (
            <div
              className="py-12 text-center"
              data-ocid="dashboard.movements.empty_state"
            >
              <p className="text-muted-foreground text-sm">暂无库存记录</p>
            </div>
          ) : (
            <div
              className="overflow-x-auto"
              data-ocid="dashboard.movements.table"
            >
              <Table className="data-table">
                <TableHeader>
                  <TableRow className="border-b border-border">
                    <TableHead className="pl-4">时间</TableHead>
                    <TableHead>商品</TableHead>
                    <TableHead>类型</TableHead>
                    <TableHead className="text-right">数量</TableHead>
                    <TableHead className="pr-4">备注</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentMovements.map((mv) => (
                    <TableRow key={mv.id.toString()}>
                      <TableCell className="pl-4 text-xs text-muted-foreground whitespace-nowrap">
                        {formatTimestamp(mv.timestamp)}
                      </TableCell>
                      <TableCell className="font-medium max-w-[160px] truncate">
                        {mv.productName}
                      </TableCell>
                      <TableCell>
                        {mv.movementType === "in" ? (
                          <span className="inline-flex items-center gap-1 badge-success">
                            <ArrowDownToLine className="w-3 h-3" />
                            入库
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 badge-danger">
                            <ArrowUpFromLine className="w-3 h-3" />
                            出库
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right font-mono font-medium">
                        {mv.movementType === "in" ? "+" : "-"}
                        {Number(mv.quantity)}
                      </TableCell>
                      <TableCell className="pr-4 text-sm text-muted-foreground max-w-[200px] truncate">
                        {mv.note || "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
