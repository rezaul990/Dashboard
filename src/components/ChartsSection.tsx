import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BranchData } from "@/types/dashboard";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

interface ChartsSectionProps {
  data: BranchData[];
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(value);
};

export const ChartsSection = ({ data }: ChartsSectionProps) => {
  // Prepare data for charts
  const branchCollectionData = data
    .map((branch) => ({
      name: branch.branchName.length > 10 
        ? branch.branchName.substring(0, 10) + "..." 
        : branch.branchName,
      target: branch.hireCollectionTarget,
      achievement: branch.hireCollectionAch,
      achievementPercent: branch.hireCollectionAchPercent,
    }))
    .sort((a, b) => b.achievementPercent - a.achievementPercent)
    .slice(0, 10); // Top 10 branches

  const overdueComparison = data.map((branch) => ({
    name: branch.branchName.length > 8 
      ? branch.branchName.substring(0, 8) + "..." 
      : branch.branchName,
    posOverdue: branch.posOverdueNov2025,
    manualOverdue: branch.manualOverdueNov2025,
  }));

  const achievementDistribution = [
    {
      name: "Excellent (≥100%)",
      value: data.filter((b) => b.hireCollectionAchPercent >= 100).length,
      color: "hsl(var(--success))",
    },
    {
      name: "Good (75-99%)",
      value: data.filter((b) => b.hireCollectionAchPercent >= 75 && b.hireCollectionAchPercent < 100).length,
      color: "hsl(var(--warning))",
    },
    {
      name: "Needs Improvement (<75%)",
      value: data.filter((b) => b.hireCollectionAchPercent < 75).length,
      color: "hsl(var(--destructive))",
    },
  ];

  const totalTarget = data.reduce((sum, b) => sum + b.hireCollectionTarget, 0);
  const totalAchievement = data.reduce((sum, b) => sum + b.hireCollectionAch, 0);
  const totalPOSOverdue = data.reduce((sum, b) => sum + b.posOverdueNov2025, 0);
  const totalManualOverdue = data.reduce((sum, b) => sum + b.manualOverdueNov2025, 0);

  return (
    <div className="space-y-6 mb-8">
      <h2 className="text-2xl font-bold">Data Visualizations</h2>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Collection Achievement Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Top 10 Branches - Collection Achievement</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={branchCollectionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  fontSize={12}
                />
                <YAxis tickFormatter={(value) => formatCurrency(value)} />
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }}
                />
                <Legend />
                <Bar dataKey="target" fill="hsl(var(--chart-1))" name="Target" />
                <Bar dataKey="achievement" fill="hsl(var(--chart-2))" name="Achievement" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Achievement Percentage Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Top 10 Branches - Achievement Percentage</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={branchCollectionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  fontSize={12}
                />
                <YAxis tickFormatter={(value) => `${value}%`} />
                <Tooltip 
                  formatter={(value: number) => `${value.toFixed(1)}%`}
                  contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="achievementPercent" 
                  stroke="hsl(var(--chart-3))" 
                  strokeWidth={2}
                  name="Achievement %"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Overdue Comparison Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Overdue Comparison (Nov 2025)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={overdueComparison.slice(0, 10)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="name" 
                  angle={-45}
                  textAnchor="end"
                  height={100}
                  fontSize={12}
                />
                <YAxis tickFormatter={(value) => formatCurrency(value)} />
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }}
                />
                <Legend />
                <Bar dataKey="posOverdue" fill="hsl(var(--chart-4))" name="POS Overdue" />
                <Bar dataKey="manualOverdue" fill="hsl(var(--chart-5))" name="Manual Overdue" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Achievement Distribution Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Branch Performance Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={achievementDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {achievementDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Target
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalTarget)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Achievement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalAchievement)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total POS Overdue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {formatCurrency(totalPOSOverdue)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Manual Overdue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {formatCurrency(totalManualOverdue)}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

