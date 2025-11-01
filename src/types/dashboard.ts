export interface BranchData {
  branchName: string;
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
}

export interface DashboardMetrics {
  totalTarget: number;
  totalAchievement: number;
  achievementPercentage: number;
  totalOverdue: number;
  totalOutstanding: number;
  totalBranches: number;
}
