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
  BarChart3,
  DollarSign,
  FileText,
  Layers,
  Package,
  TrendingUp,
} from "lucide-react";
import { useMemo } from "react";
import { useAllProducts } from "../hooks/useQueries";
import { formatCNY, formatNumber } from "../utils/format";

interface CategoryReport {
  category: string;
  count: number;
  totalStock: number;
  totalPurchaseValue: number;
  totalSellValue: number;
  profitMargin: number;
}

export default function Reports() {
  const { data: products = [], isLoading } = useAllProducts();

  const stats = useMemo(() => {
    const totalProducts = products.length;
    const totalStock = products.reduce((sum, p) => sum + Number(p.stock), 0);
    const totalPurchaseValue = products.reduce(
      (sum, p) => sum + p.purchasePrice * Number(p.stock),
      0,
    );
    const totalSellValue = products.reduce(
      (sum, p) => sum + p.sellingPrice * Number(p.stock),
      0,
    );

    // Group by category
    const categoryMap: Record<string, CategoryReport> = {};
    for (const product of products) {
      if (!categoryMap[product.category]) {
        categoryMap[product.category] = {
          category: product.category,
          count: 0,
          totalStock: 0,
          totalPurchaseValue: 0,
          totalSellValue: 0,
          profitMargin: 0,
        };
      }
      const cat = categoryMap[product.category];
      cat.count++;
      cat.totalStock += Number(product.stock);
      cat.totalPurchaseValue += product.purchasePrice * Number(product.stock);
      cat.totalSellValue += product.sellingPrice * Number(product.stock);
    }

    const categoryReports = Object.values(categoryMap)
      .map((cat) => ({
        ...cat,
        profitMargin:
          cat.totalPurchaseValue > 0
            ? ((cat.totalSellValue - cat.totalPurchaseValue) /
                cat.totalPurchaseValue) *
              100
            : 0,
      }))
      .sort((a, b) => b.totalSellValue - a.totalSellValue);

    return {
      totalProducts,
      totalStock,
      totalPurchaseValue,
      totalSellValue,
      categoryReports,
    };
  }, [products]);

  if (isLoading) {
    return (
      <div className="space-y-5 animate-fade-in">
        <Skeleton className="h-8 w-32" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  const overallMargin =
    stats.totalPurchaseValue > 0
      ? ((stats.totalSellValue - stats.totalPurchaseValue) /
          stats.totalPurchaseValue) *
        100
      : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">库存报表</h1>
          <p className="text-sm text-muted-foreground mt-1">库存价值分析</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/60 rounded-md px-3 py-2 border border-border">
          <FileText className="w-3.5 h-3.5" />
          数据仅供参考，如需导出请联系管理员
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="shadow-card">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  商品总数
                </p>
                <p className="text-2xl font-bold text-foreground mt-1">
                  {formatNumber(stats.totalProducts)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">件商品</p>
              </div>
              <Package className="w-4 h-4 text-muted-foreground mt-1" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  总库存量
                </p>
                <p className="text-2xl font-bold text-foreground mt-1 font-mono">
                  {formatNumber(stats.totalStock)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">件</p>
              </div>
              <Layers className="w-4 h-4 text-muted-foreground mt-1" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  库存总进价
                </p>
                <p className="text-xl font-bold text-foreground mt-1 font-mono">
                  {formatCNY(stats.totalPurchaseValue)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">按进价计算</p>
              </div>
              <DollarSign className="w-4 h-4 text-muted-foreground mt-1" />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardContent className="p-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  库存总售价
                </p>
                <p className="text-xl font-bold text-success mt-1 font-mono">
                  {formatCNY(stats.totalSellValue)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  利润率{" "}
                  <span className="font-semibold text-success">
                    {overallMargin.toFixed(1)}%
                  </span>
                </p>
              </div>
              <TrendingUp className="w-4 h-4 text-success mt-1" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Profit visualization */}
      <Card className="shadow-card">
        <CardHeader className="pb-3 border-b border-border">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-primary" />
            <CardTitle className="text-base font-semibold">
              进价 vs 售价
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="pt-4 space-y-3">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>总进价</span>
              <span className="font-mono">
                {formatCNY(stats.totalPurchaseValue)}
              </span>
            </div>
            <div className="h-3 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-primary/70 transition-all duration-500"
                style={{ width: "100%" }}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>总售价</span>
              <span className="font-mono text-success">
                {formatCNY(stats.totalSellValue)}
              </span>
            </div>
            <div className="h-3 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-success/70 transition-all duration-500"
                style={{
                  width: `${Math.min(100, stats.totalPurchaseValue > 0 ? (stats.totalSellValue / stats.totalSellValue) * 100 : 0)}%`,
                }}
              />
            </div>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <div className="w-2.5 h-2.5 rounded-full bg-primary/70" />
              <span>进价合计</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground ml-4">
              <div className="w-2.5 h-2.5 rounded-full bg-success/70" />
              <span>售价合计</span>
            </div>
            <span className="ml-auto text-xs font-medium">
              潜在利润:{" "}
              <span className="text-success">
                {formatCNY(stats.totalSellValue - stats.totalPurchaseValue)}
              </span>
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Category breakdown */}
      <Card className="shadow-card">
        <CardHeader className="pb-3 border-b border-border">
          <CardTitle className="text-base font-semibold">按类别统计</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {stats.categoryReports.length === 0 ? (
            <div className="py-12 text-center" data-ocid="reports.empty_state">
              <p className="text-muted-foreground text-sm">暂无数据</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table className="data-table">
                <TableHeader>
                  <TableRow className="border-b border-border bg-muted/40">
                    <TableHead className="pl-4">类别</TableHead>
                    <TableHead className="text-center">商品数量</TableHead>
                    <TableHead className="text-center">总库存</TableHead>
                    <TableHead className="text-right">总进价值</TableHead>
                    <TableHead className="text-right">总售价值</TableHead>
                    <TableHead className="text-right pr-4">利润空间</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.categoryReports.map((cat, index) => (
                    <TableRow
                      key={cat.category}
                      data-ocid={`reports.item.${index + 1}`}
                    >
                      <TableCell className="pl-4 font-medium">
                        {cat.category}
                      </TableCell>
                      <TableCell className="text-center font-mono">
                        {cat.count}
                      </TableCell>
                      <TableCell className="text-center font-mono">
                        {formatNumber(cat.totalStock)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {formatCNY(cat.totalPurchaseValue)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {formatCNY(cat.totalSellValue)}
                      </TableCell>
                      <TableCell className="text-right pr-4">
                        <span
                          className={`font-medium font-mono text-sm ${cat.profitMargin >= 0 ? "text-success" : "text-destructive"}`}
                        >
                          {cat.profitMargin >= 0 ? "+" : ""}
                          {cat.profitMargin.toFixed(1)}%
                        </span>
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
