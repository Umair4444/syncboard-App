import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";
import { ClientData } from "@/hooks/useGoogleSheet";

interface StatusChartProps {
  data: ClientData[];
}

// Define types for tooltip payload items
type TooltipPayloadItem = {
  name?: string;
  value?: number | string;
  payload?: Record<string, unknown>;
};

// Define props for the custom tooltip
interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
}

export function StatusChart({ data }: StatusChartProps) {
  // Process data to get status distribution
  const statusCounts = data.reduce((acc, item) => {
    const status = item.Status || "Unknown";
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(statusCounts).map(([name, value]) => ({
    name,
    value,
  }));

  // Add sample data if no real data exists
  if (chartData.length === 0) {
    chartData.push(
      { name: "Completed", value: 45 },
      { name: "In Progress", value: 25 },
      { name: "Pending", value: 20 },
      { name: "Cancelled", value: 10 }
    );
  }

  const COLORS = [
    "var(--success)",
    "var(--neon-cyan)",
    "var(--warning)",
    "var(--destructive)",
    "var(--neon-purple)",
    "var(--neon-pink)",
  ];

  const CustomTooltip = ({ active, payload }: CustomTooltipProps) => {
    if (active && payload && payload.length) {
      const { name, value } = payload[0];
      return (
        <div className="glass rounded-lg p-3 border border-primary/20 shadow-lg">
          <p className="text-sm font-medium text-primary">{name}</p>
          <p className="text-sm text-foreground">
            Count:{" "}
            <span className="font-bold text-neon-cyan">{value}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass glass-hover rounded-lg p-6 h-80 mb-5">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">
            Project Status
          </h3>
          <p className="text-sm text-muted-foreground">
            Current project distribution
          </p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={40}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
                stroke="var(--background)"
                strokeWidth={2}
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            wrapperStyle={{
              fontSize: "12px",
              color: "var(--muted-foreground)",
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
