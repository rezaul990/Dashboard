import { BranchData } from "@/types/dashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowUp, ArrowDown, TrendingUp, AlertTriangle } from "lucide-react";
import { Separator } from "@/components/ui/separator";

interface BranchCardProps {
  data: BranchData;
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(value);
};

const formatPercent = (value: number) => {
  return `${value.toFixed(1)}%`;
};

export const BranchCard = ({ data }: BranchCardProps) => {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="text-lg font-bold">{data.branchName}</span>
          <Badge
            variant={
              data.hireCollectionAchPercent >= 100
                ? "default"
                : data.hireCollectionAchPercent >= 75
                ? "secondary"
                : "destructive"
            }
          >
            {formatPercent(data.hireCollectionAchPercent)}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Row 2: Hire Collection Target, Achievement, and Percentage */}
        <div className="space-y-2">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <p className="text-xs text-muted-foreground">Hire Collection Target</p>
              <p className="font-semibold text-sm">{formatCurrency(data.hireCollectionTarget)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Hire Collection Achievement</p>
              <p className="font-semibold text-sm">{formatCurrency(data.hireCollectionAch)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Hire Collection Achievement %</p>
              <p className="font-semibold text-sm">{formatPercent(data.hireCollectionAchPercent)}</p>
            </div>
          </div>
        </div>

        <Separator />

        {/* Row 3: Hire Sales, Collection, and Ratio */}
        <div className="space-y-2">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <p className="text-xs text-muted-foreground">Hire Sales</p>
              <p className="font-semibold text-sm">{formatCurrency(data.hireSales)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Hire Collection</p>
              <p className="font-semibold text-sm">{formatCurrency(data.hireCollection)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Hire Sales vs Hire Collection Ratio %</p>
              <p className="font-semibold text-sm">{formatPercent(data.hireSalesVsCollectionRatio)}</p>
            </div>
          </div>
        </div>

        <Separator />

        {/* Row 4: POS Overdue October, November, and Change */}
        <div className="space-y-2">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <p className="text-xs text-muted-foreground">(POS) Overdue October 2025</p>
              <p className="font-semibold text-sm">{formatCurrency(data.posOverdueOct2025)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">(POS) Overdue November 2025</p>
              <p className="font-semibold text-sm">{formatCurrency(data.posOverdueNov2025)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Increase/Decrease</p>
              <div className="flex items-center gap-1">
                <p className="font-semibold text-sm">{formatCurrency(Math.abs(data.posIncreaseDecrease))}</p>
                {data.posIncreaseDecrease !== 0 && (
                  data.posIncreaseDecrease > 0 ? (
                    <ArrowUp className="w-3 h-3 text-destructive" />
                  ) : (
                    <ArrowDown className="w-3 h-3 text-success" />
                  )
                )}
              </div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Row 5: Manual Overdue October, November, and Change */}
        <div className="space-y-2">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <p className="text-xs text-muted-foreground">(Manual) Overdue October 2025</p>
              <p className="font-semibold text-sm">{formatCurrency(data.manualOverdueOct2025)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">(Manual) Overdue November 2025</p>
              <p className="font-semibold text-sm">{formatCurrency(data.manualOverdueNov2025)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Increase/Decrease</p>
              <div className="flex items-center gap-1">
                <p className="font-semibold text-sm">{formatCurrency(Math.abs(data.manualIncreaseDecrease))}</p>
                {data.manualIncreaseDecrease !== 0 && (
                  data.manualIncreaseDecrease > 0 ? (
                    <ArrowUp className="w-3 h-3 text-destructive" />
                  ) : (
                    <ArrowDown className="w-3 h-3 text-success" />
                  )
                )}
              </div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Row 6: Mature Overdue Qty and Amount (POS) */}
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-muted-foreground">Mature Overdue Qty (POS)</p>
              <p className="font-semibold text-sm">{data.matureOverdueQtyPos}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Mature Overdue Amount (POS)</p>
              <p className="font-semibold text-sm">{formatCurrency(data.matureOverdueAmountPos)}</p>
            </div>
          </div>
        </div>

        <Separator />

        {/* Row 7: Mature Overdue Qty and Amount (Manual) */}
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-muted-foreground">Mature Overdue Qty (Manual)</p>
              <p className="font-semibold text-sm">{data.matureOverdueQtyManual}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Mature Overdue Amount (Manual)</p>
              <p className="font-semibold text-sm">{formatCurrency(data.matureOverdueAmountManual)}</p>
            </div>
          </div>
        </div>

        <Separator />

        {/* Row 8: Hire Outstanding (POS) and (Manual) */}
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-muted-foreground">Hire Outstanding (POS)</p>
              <p className="font-semibold text-sm">{formatCurrency(data.hireOutstandingPos)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Hire Outstanding (Manual)</p>
              <p className="font-semibold text-sm">{formatCurrency(data.hireOutstandingManual)}</p>
            </div>
          </div>
        </div>

        <Separator />

        {/* Row 9: Only DP Qty, Only DP (without Reschedule), and 3 Month No Coll */}
        <div className="space-y-2">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <p className="text-xs text-muted-foreground">Only DP Qty</p>
              <p className="font-semibold text-sm">{data.onlyDpQty}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Only DP (without Reschedule)</p>
              <p className="font-semibold text-sm">{data.onlyDpWithoutReschedule}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">3 Month No Coll AC (Manual)</p>
              <p className="font-semibold text-sm">{data.threeMonthNoCollManual}</p>
            </div>
          </div>
        </div>

        <Separator />

        {/* Row 10: Profit Target, Achievement, and Percentage */}
        <div className="space-y-2">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <p className="text-xs text-muted-foreground">Profit Target</p>
              <p className="font-semibold text-sm">{formatCurrency(data.profitTarget)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Profit Achievement</p>
              <p className="font-semibold text-sm">{formatCurrency(data.profitAch)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Profit Achievement %</p>
              <p className="font-semibold text-sm">{formatPercent(data.profitAchPercent)}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
