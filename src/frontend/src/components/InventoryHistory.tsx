import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { ArrowDownToLine, ArrowUpFromLine, History } from "lucide-react";
import { useMemo, useState } from "react";
import { useAllMovements, useAllProducts } from "../hooks/useQueries";
import { formatTimestamp } from "../utils/format";

export default function InventoryHistory() {
  const [filterProductId, setFilterProductId] = useState<string | null>(null);
  const { data: movements = [], isLoading: movLoading } = useAllMovements();
  const { data: products = [], isLoading: prodLoading } = useAllProducts();

  const isLoading = movLoading || prodLoading;

  const sortedMovements = useMemo(() => {
    let filtered = [...movements];
    if (filterProductId && filterProductId !== "all") {
      filtered = filtered.filter(
        (m) => m.productId.toString() === filterProductId,
      );
    }
    return filtered.sort((a, b) => Number(b.timestamp) - Number(a.timestamp));
  }, [movements, filterProductId]);

  if (isLoading) {
    return (
      <div className="space-y-5 animate-fade-in">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">库存记录</h1>
          <p className="text-sm text-muted-foreground mt-1">
            共 {sortedMovements.length} 条记录
          </p>
        </div>

        {/* Filter by product */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">筛选商品：</span>
          <Select
            value={filterProductId ?? "all"}
            onValueChange={(v) => setFilterProductId(v === "all" ? null : v)}
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="全部商品" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部商品</SelectItem>
              {products.map((p) => (
                <SelectItem key={p.id.toString()} value={p.id.toString()}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <Card className="shadow-card">
        <CardContent className="p-0">
          {sortedMovements.length === 0 ? (
            <div
              className="py-16 text-center"
              data-ocid="inventory.empty_state"
            >
              <History className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">暂无库存记录</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table className="data-table">
                <TableHeader>
                  <TableRow className="border-b border-border bg-muted/40">
                    <TableHead className="pl-4">时间</TableHead>
                    <TableHead>商品名称</TableHead>
                    <TableHead>类型</TableHead>
                    <TableHead className="text-center">数量</TableHead>
                    <TableHead className="pr-4">备注</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedMovements.map((mv, index) => (
                    <TableRow
                      key={mv.id.toString()}
                      data-ocid={`inventory.item.${index + 1}`}
                    >
                      <TableCell className="pl-4 text-xs text-muted-foreground whitespace-nowrap">
                        {formatTimestamp(mv.timestamp)}
                      </TableCell>
                      <TableCell className="font-medium">
                        {mv.productName}
                      </TableCell>
                      <TableCell>
                        {mv.movementType === "in" ? (
                          <span className="inline-flex items-center gap-1.5 badge-success">
                            <ArrowDownToLine className="w-3 h-3" />
                            入库
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 badge-danger">
                            <ArrowUpFromLine className="w-3 h-3" />
                            出库
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        <span
                          className={`font-bold font-mono text-sm ${mv.movementType === "in" ? "text-success" : "text-destructive"}`}
                        >
                          {mv.movementType === "in" ? "+" : "-"}
                          {Number(mv.quantity)}
                        </span>
                      </TableCell>
                      <TableCell className="pr-4 text-sm text-muted-foreground max-w-[300px] truncate">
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
