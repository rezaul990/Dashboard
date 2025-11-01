import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";
import { BranchData } from "@/types/dashboard";

interface BranchFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  sortBy: string;
  onSortChange: (value: string) => void;
  filterBy: string;
  onFilterChange: (value: string) => void;
  branchCount: number;
  onClearFilters: () => void;
}

export const BranchFilters = ({
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  filterBy,
  onFilterChange,
  branchCount,
  onClearFilters,
}: BranchFiltersProps) => {
  const hasActiveFilters = searchQuery !== "" || sortBy !== "name" || filterBy !== "all";

  return (
    <div className="mb-6 space-y-4">
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search branches..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Sort By */}
        <Select value={sortBy} onValueChange={onSortChange}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="name">Name (A-Z)</SelectItem>
            <SelectItem value="achievement-desc">Achievement % (High-Low)</SelectItem>
            <SelectItem value="achievement-asc">Achievement % (Low-High)</SelectItem>
            <SelectItem value="target-desc">Target (High-Low)</SelectItem>
            <SelectItem value="posOverdue-desc">POS Overdue (High-Low)</SelectItem>
            <SelectItem value="manualOverdue-desc">Manual Overdue (High-Low)</SelectItem>
          </SelectContent>
        </Select>

        {/* Filter By */}
        <Select value={filterBy} onValueChange={onFilterChange}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Filter by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Branches</SelectItem>
            <SelectItem value="excellent">Excellent (≥100%)</SelectItem>
            <SelectItem value="good">Good (75-99%)</SelectItem>
            <SelectItem value="needs-improvement">Needs Improvement (&lt;75%)</SelectItem>
            <SelectItem value="high-overdue">High Overdue</SelectItem>
          </SelectContent>
        </Select>

        {/* Clear Filters */}
        {hasActiveFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={onClearFilters}
            className="gap-2"
          >
            <X className="w-4 h-4" />
            Clear
          </Button>
        )}
      </div>

      <div className="text-sm text-muted-foreground">
        Showing {branchCount} branch{branchCount !== 1 ? "es" : ""}
      </div>
    </div>
  );
};

export const filterAndSortBranches = (
  data: BranchData[],
  searchQuery: string,
  sortBy: string,
  filterBy: string
): BranchData[] => {
  let filtered = [...data];

  // Search filter
  if (searchQuery) {
    const query = searchQuery.toLowerCase();
    filtered = filtered.filter((branch) =>
      branch.branchName.toLowerCase().includes(query)
    );
  }

  // Performance filter
  if (filterBy === "excellent") {
    filtered = filtered.filter((b) => b.hireCollectionAchPercent >= 100);
  } else if (filterBy === "good") {
    filtered = filtered.filter(
      (b) => b.hireCollectionAchPercent >= 75 && b.hireCollectionAchPercent < 100
    );
  } else if (filterBy === "needs-improvement") {
    filtered = filtered.filter((b) => b.hireCollectionAchPercent < 75);
  } else if (filterBy === "high-overdue") {
    const avgOverdue =
      filtered.reduce((sum, b) => sum + b.posOverdueNov2025 + b.manualOverdueNov2025, 0) /
      filtered.length;
    filtered = filtered.filter(
      (b) => b.posOverdueNov2025 + b.manualOverdueNov2025 > avgOverdue
    );
  }

  // Sort
  filtered.sort((a, b) => {
    switch (sortBy) {
      case "name":
        return a.branchName.localeCompare(b.branchName);
      case "achievement-desc":
        return b.hireCollectionAchPercent - a.hireCollectionAchPercent;
      case "achievement-asc":
        return a.hireCollectionAchPercent - b.hireCollectionAchPercent;
      case "target-desc":
        return b.hireCollectionTarget - a.hireCollectionTarget;
      case "posOverdue-desc":
        return b.posOverdueNov2025 - a.posOverdueNov2025;
      case "manualOverdue-desc":
        return b.manualOverdueNov2025 - a.manualOverdueNov2025;
      default:
        return 0;
    }
  });

  return filtered;
};

