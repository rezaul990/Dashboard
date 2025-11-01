import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchCSVData } from "@/lib/csvParser";
import { BranchData, DashboardMetrics } from "@/types/dashboard";
import { MetricCard } from "@/components/MetricCard";
import { BranchCard } from "@/components/BranchCard";
import { DashboardHeader } from "@/components/DashboardHeader";
import { ChartsSection } from "@/components/ChartsSection";
import { BranchFilters, filterAndSortBranches } from "@/components/BranchFilters";
import {
  Target,
  TrendingUp,
  AlertTriangle,
  Building2,
  DollarSign,
  BarChart3,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const CSV_URL =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vSYee4btsN4snQ5ay4Tt0qeVX7_HJFKFBWAOHDt1yQ7Y0L-OeaIYcmJZskQqHDQQITp8DYGqN46qw60/pub?output=csv";

interface AllMetrics {
  hireCollectionTarget: number;
  hireCollectionAch: number;
  hireCollectionAchPercent: number;
  hireSales: number;
  hireCollection: number;
  hireSalesVsCollectionRatio: number;
  posOverdueOct2025: number;
  posOverdueNov2025: number;
  posIncreaseDecrease: number;
  manualOverdueOct2025: number;
  manualOverdueNov2025: number;
  manualIncreaseDecrease: number;
  matureOverdueQtyPos: number;
  matureOverdueAmountPos: number;
  matureOverdueQtyManual: number;
  matureOverdueAmountManual: number;
  hireOutstandingPos: number;
  hireOutstandingManual: number;
  onlyDpQty: number;
  onlyDpWithoutReschedule: number;
  threeMonthNoCollManual: number;
  profitTarget: number;
  profitAch: number;
  profitAchPercent: number;
  totalBranches: number;
}

const calculateAllMetrics = (data: BranchData[]): AllMetrics => {
  const totals = data.reduce(
    (acc, branch) => ({
      hireCollectionTarget: acc.hireCollectionTarget + branch.hireCollectionTarget,
      hireCollectionAch: acc.hireCollectionAch + branch.hireCollectionAch,
      hireSales: acc.hireSales + branch.hireSales,
      hireCollection: acc.hireCollection + branch.hireCollection,
      posOverdueOct2025: acc.posOverdueOct2025 + branch.posOverdueOct2025,
      posOverdueNov2025: acc.posOverdueNov2025 + branch.posOverdueNov2025,
      posIncreaseDecrease: acc.posIncreaseDecrease + branch.posIncreaseDecrease,
      manualOverdueOct2025: acc.manualOverdueOct2025 + branch.manualOverdueOct2025,
      manualOverdueNov2025: acc.manualOverdueNov2025 + branch.manualOverdueNov2025,
      manualIncreaseDecrease: acc.manualIncreaseDecrease + branch.manualIncreaseDecrease,
      matureOverdueQtyPos: acc.matureOverdueQtyPos + branch.matureOverdueQtyPos,
      matureOverdueAmountPos: acc.matureOverdueAmountPos + branch.matureOverdueAmountPos,
      matureOverdueQtyManual: acc.matureOverdueQtyManual + branch.matureOverdueQtyManual,
      matureOverdueAmountManual: acc.matureOverdueAmountManual + branch.matureOverdueAmountManual,
      hireOutstandingPos: acc.hireOutstandingPos + branch.hireOutstandingPos,
      hireOutstandingManual: acc.hireOutstandingManual + branch.hireOutstandingManual,
      onlyDpQty: acc.onlyDpQty + branch.onlyDpQty,
      onlyDpWithoutReschedule: acc.onlyDpWithoutReschedule + branch.onlyDpWithoutReschedule,
      threeMonthNoCollManual: acc.threeMonthNoCollManual + branch.threeMonthNoCollManual,
      profitTarget: acc.profitTarget + branch.profitTarget,
      profitAch: acc.profitAch + branch.profitAch,
    }),
    {
      hireCollectionTarget: 0,
      hireCollectionAch: 0,
      hireSales: 0,
      hireCollection: 0,
      posOverdueOct2025: 0,
      posOverdueNov2025: 0,
      posIncreaseDecrease: 0,
      manualOverdueOct2025: 0,
      manualOverdueNov2025: 0,
      manualIncreaseDecrease: 0,
      matureOverdueQtyPos: 0,
      matureOverdueAmountPos: 0,
      matureOverdueQtyManual: 0,
      matureOverdueAmountManual: 0,
      hireOutstandingPos: 0,
      hireOutstandingManual: 0,
      onlyDpQty: 0,
      onlyDpWithoutReschedule: 0,
      threeMonthNoCollManual: 0,
      profitTarget: 0,
      profitAch: 0,
    }
  );

  const hireCollectionAchPercent = totals.hireCollectionTarget > 0 
    ? (totals.hireCollectionAch / totals.hireCollectionTarget) * 100 
    : 0;
  
  const hireSalesVsCollectionRatio = totals.hireSales > 0
    ? (totals.hireCollection / totals.hireSales) * 100
    : 0;

  const profitAchPercent = totals.profitTarget > 0
    ? (totals.profitAch / totals.profitTarget) * 100
    : 0;

  return {
    ...totals,
    hireCollectionAchPercent,
    hireSalesVsCollectionRatio,
    profitAchPercent,
    totalBranches: data.length,
  };
};

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(value);
};

const Index = () => {
  const { toast } = useToast();
  const [lastUpdated, setLastUpdated] = useState<Date>();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [filterBy, setFilterBy] = useState("all");

  const { data: branchData, isLoading, error, refetch } = useQuery({
    queryKey: ["dashboard-data"],
    queryFn: () => fetchCSVData(CSV_URL),
    refetchInterval: 300000, // Refresh every 5 minutes
  });

  useEffect(() => {
    if (branchData) {
      setLastUpdated(new Date());
    }
  }, [branchData]);

  useEffect(() => {
    if (error) {
      toast({
        title: "Error loading data",
        description: "Failed to fetch dashboard data. Please try again.",
        variant: "destructive",
      });
    }
  }, [error, toast]);

  const handleRefresh = async () => {
    await refetch();
    toast({
      title: "Data refreshed",
      description: "Dashboard data has been updated successfully.",
    });
  };

  const handleExport = () => {
    if (!branchData) return;

    const filteredData = filterAndSortBranches(branchData, searchQuery, sortBy, filterBy);
    
    // Convert to CSV
    const headers = [
      "Branch Name",
      "Collection Target",
      "Collection Achievement",
      "Achievement %",
      "Sales",
      "Collection",
      "POS Overdue (Nov)",
      "Manual Overdue (Nov)",
      "Outstanding (POS)",
      "Outstanding (Manual)",
    ];

    const rows = filteredData.map((branch) => [
      branch.branchName,
      branch.hireCollectionTarget,
      branch.hireCollectionAch,
      branch.hireCollectionAchPercent.toFixed(2),
      branch.hireSales,
      branch.hireCollection,
      branch.posOverdueNov2025,
      branch.manualOverdueNov2025,
      branch.hireOutstandingPos,
      branch.hireOutstandingManual,
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `collection-dashboard-${new Date().toISOString().split("T")[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Export successful",
      description: "Data has been exported to CSV file.",
    });
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setSortBy("name");
    setFilterBy("all");
  };

  const filteredBranches = branchData
    ? filterAndSortBranches(branchData, searchQuery, sortBy, filterBy)
    : [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-7xl mx-auto">
          <Skeleton className="h-20 w-full mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {[...Array(6)].map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (error || !branchData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="text-center">
          <AlertTriangle className="w-16 h-16 text-destructive mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Failed to Load Dashboard</h2>
          <p className="text-muted-foreground mb-4">
            Unable to fetch data from the source
          </p>
          <button
            onClick={handleRefresh}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const metrics = calculateAllMetrics(branchData);

  return (
    <div className="min-h-screen bg-background transition-colors duration-200">
      <div className="max-w-7xl mx-auto p-6">
        <DashboardHeader
          onRefresh={handleRefresh}
          isRefreshing={isLoading}
          lastUpdated={lastUpdated}
          onExport={handleExport}
        />

        <Tabs defaultValue="overview" className="mb-8">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="branches">Branches</TabsTrigger>
            <TabsTrigger value="charts">Charts & Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="mb-8">
              <h2 className="text-2xl font-bold mb-4">Key Metrics Overview</h2>
              <div className="space-y-6">
                {/* Row 1: Total Branches */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <MetricCard
                    title="Total Branches"
                    value={metrics.totalBranches}
                    icon={Building2}
                    description="Active collection branches"
                    variant="default"
                  />
                </div>

                {/* Row 2: Hire Collection Target, Achievement, and Percentage */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <MetricCard
                    title="Hire Collection Target"
                    value={formatCurrency(metrics.hireCollectionTarget)}
                    icon={Target}
                    description="Total target across all branches"
                    variant="default"
                  />
                  <MetricCard
                    title="Hire Collection Achievement"
                    value={formatCurrency(metrics.hireCollectionAch)}
                    icon={TrendingUp}
                    description="Total achievement"
                    variant="default"
                  />
                  <MetricCard
                    title="Hire Collection Achievement %"
                    value={`${metrics.hireCollectionAchPercent.toFixed(1)}%`}
                    icon={BarChart3}
                    description="Achievement percentage"
                    variant={metrics.hireCollectionAchPercent >= 100 ? "success" : "warning"}
                  />
                </div>

                {/* Row 3: Hire Sales, Collection, and Ratio */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <MetricCard
                    title="Hire Sales"
                    value={formatCurrency(metrics.hireSales)}
                    icon={DollarSign}
                    description="Total hire sales"
                    variant="default"
                  />
                  <MetricCard
                    title="Hire Collection"
                    value={formatCurrency(metrics.hireCollection)}
                    icon={DollarSign}
                    description="Total hire collection"
                    variant="default"
                  />
                  <MetricCard
                    title="Hire Sales vs Hire Collection Ratio %"
                    value={`${metrics.hireSalesVsCollectionRatio.toFixed(1)}%`}
                    icon={BarChart3}
                    description="Collection efficiency ratio"
                    variant="default"
                  />
                </div>

                {/* Row 4: POS Overdue October, November, and Change */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <MetricCard
                    title="(POS) Overdue October 2025"
                    value={formatCurrency(metrics.posOverdueOct2025)}
                    icon={AlertTriangle}
                    description="POS overdue for October 2025"
                    variant="destructive"
                  />
                  <MetricCard
                    title="(POS) Overdue November 2025"
                    value={formatCurrency(metrics.posOverdueNov2025)}
                    icon={AlertTriangle}
                    description="POS overdue for November 2025"
                    variant="destructive"
                  />
                  <MetricCard
                    title="Increase/Decrease"
                    value={formatCurrency(Math.abs(metrics.posIncreaseDecrease))}
                    icon={metrics.posIncreaseDecrease > 0 ? TrendingUp : TrendingUp}
                    description={metrics.posIncreaseDecrease > 0 ? "Increase" : "Decrease"}
                    variant={metrics.posIncreaseDecrease > 0 ? "destructive" : "success"}
                  />
                </div>

                {/* Row 5: Manual Overdue October, November, and Change */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <MetricCard
                    title="(Manual) Overdue October 2025"
                    value={formatCurrency(metrics.manualOverdueOct2025)}
                    icon={AlertTriangle}
                    description="Manual overdue for October 2025"
                    variant="destructive"
                  />
                  <MetricCard
                    title="(Manual) Overdue November 2025"
                    value={formatCurrency(metrics.manualOverdueNov2025)}
                    icon={AlertTriangle}
                    description="Manual overdue for November 2025"
                    variant="destructive"
                  />
                  <MetricCard
                    title="Increase/Decrease"
                    value={formatCurrency(Math.abs(metrics.manualIncreaseDecrease))}
                    icon={metrics.manualIncreaseDecrease > 0 ? TrendingUp : TrendingUp}
                    description={metrics.manualIncreaseDecrease > 0 ? "Increase" : "Decrease"}
                    variant={metrics.manualIncreaseDecrease > 0 ? "destructive" : "success"}
                  />
                </div>

                {/* Row 6: Mature Overdue Qty and Amount (POS) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <MetricCard
                    title="Mature Overdue Qty (POS)"
                    value={metrics.matureOverdueQtyPos}
                    icon={AlertTriangle}
                    description="POS mature overdue quantity"
                    variant="destructive"
                  />
                  <MetricCard
                    title="Mature Overdue Amount (POS)"
                    value={formatCurrency(metrics.matureOverdueAmountPos)}
                    icon={DollarSign}
                    description="POS mature overdue amount"
                    variant="destructive"
                  />
                </div>

                {/* Row 7: Mature Overdue Qty and Amount (Manual) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <MetricCard
                    title="Mature Overdue Qty (Manual)"
                    value={metrics.matureOverdueQtyManual}
                    icon={AlertTriangle}
                    description="Manual mature overdue quantity"
                    variant="destructive"
                  />
                  <MetricCard
                    title="Mature Overdue Amount (Manual)"
                    value={formatCurrency(metrics.matureOverdueAmountManual)}
                    icon={DollarSign}
                    description="Manual mature overdue amount"
                    variant="destructive"
                  />
                </div>

                {/* Row 8: Hire Outstanding (POS) and (Manual) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <MetricCard
                    title="Hire Outstanding (POS)"
                    value={formatCurrency(metrics.hireOutstandingPos)}
                    icon={DollarSign}
                    description="POS hire outstanding"
                    variant="warning"
                  />
                  <MetricCard
                    title="Hire Outstanding (Manual)"
                    value={formatCurrency(metrics.hireOutstandingManual)}
                    icon={DollarSign}
                    description="Manual hire outstanding"
                    variant="warning"
                  />
                </div>

                {/* Row 9: Only DP Qty, Only DP (without Reschedule), and 3 Month No Coll */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <MetricCard
                    title="Only DP Qty"
                    value={metrics.onlyDpQty}
                    icon={BarChart3}
                    description="Only down payment quantity"
                    variant="default"
                  />
                  <MetricCard
                    title="Only DP (without Reschedule)"
                    value={metrics.onlyDpWithoutReschedule}
                    icon={BarChart3}
                    description="DP without reschedule"
                    variant="default"
                  />
                  <MetricCard
                    title="3 Month No Coll AC (Manual)"
                    value={metrics.threeMonthNoCollManual}
                    icon={AlertTriangle}
                    description="Accounts with no collection for 3 months"
                    variant="destructive"
                  />
                </div>

                {/* Row 10: Profit Target, Achievement, and Percentage */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <MetricCard
                    title="Profit Target"
                    value={formatCurrency(metrics.profitTarget)}
                    icon={Target}
                    description="Total profit target"
                    variant="default"
                  />
                  <MetricCard
                    title="Profit Achievement"
                    value={formatCurrency(metrics.profitAch)}
                    icon={TrendingUp}
                    description="Total profit achievement"
                    variant="default"
                  />
                  <MetricCard
                    title="Profit Achievement %"
                    value={`${metrics.profitAchPercent.toFixed(1)}%`}
                    icon={BarChart3}
                    description="Profit achievement percentage"
                    variant={metrics.profitAchPercent >= 100 ? "success" : "warning"}
                  />
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="branches" className="space-y-6">
            <BranchFilters
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              sortBy={sortBy}
              onSortChange={setSortBy}
              filterBy={filterBy}
              onFilterChange={setFilterBy}
              branchCount={filteredBranches.length}
              onClearFilters={handleClearFilters}
            />
            {filteredBranches.length === 0 ? (
              <div className="text-center py-12">
                <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No branches found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search or filter criteria
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredBranches.map((branch, index) => (
                  <BranchCard key={index} data={branch} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="charts" className="space-y-6">
            <ChartsSection data={branchData} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Index;
