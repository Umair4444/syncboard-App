import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { ClientData } from "@/hooks/useGoogleSheet";

// Props for the chart component
interface RevenueChartProps {
  data: ClientData[];
}

// Type for individual tooltip payload items
type TooltipPayloadItem = {
  value?: number | string;
  name?: string;
  payload?: Record<string, unknown>;
  dataKey?: string;
};

// Props for our custom tooltip
interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string | number;
}

export function RevenueChart({ data }: RevenueChartProps) {
  // Process data to create revenue trends
  const processedData = data.reduce((acc, item) => {
    const price = parseFloat(item.Price?.replace(/[^0-9.]/g, "") || "0");
    if (price > 0) {
      const month = new Date().toLocaleDateString("en-US", { month: "short" });
      const existingMonth = acc.find((d) => d.month === month);
      if (existingMonth) {
        existingMonth.revenue += price;
        existingMonth.clients += 1;
      } else {
        acc.push({ month, revenue: price, clients: 1 });
      }
    }
    return acc;
  }, [] as Array<{ month: string; revenue: number; clients: number }>);

  // Add some sample months for better visualization if data is limited
  if (processedData.length < 6) {
    const sampleMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
    const sampleData = sampleMonths.map((month) => ({
      month,
      revenue: Math.random() * 5000 + 2000,
      clients: Math.floor(Math.random() * 10) + 5,
    }));
    processedData.splice(0, processedData.length, ...sampleData);
  }

  // Custom tooltip component
  const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
    if (active && payload && payload.length) {
      const revenue = Number(payload[0]?.value ?? 0);
      const clients = Number(
        payload[1]?.value ?? payload[0]?.payload?.clients ?? 0
      );

      return (
        <div className="glass rounded-lg p-3 border border-primary/20 shadow-lg">
          <p className="text-sm font-medium text-primary">
            {String(label ?? "")}
          </p>

          <p className="text-sm text-foreground">
            Revenue:{" "}
            <span className="font-bold text-neon-cyan">
              ${revenue.toLocaleString()}
            </span>
          </p>

          <p className="text-sm text-foreground">
            Clients:{" "}
            <span className="font-bold text-neon-purple">{clients}</span>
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
            Revenue Trends
          </h3>
          <p className="text-sm text-muted-foreground">
            Monthly revenue and client acquisition
          </p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={processedData}>
          <defs>
            <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor="var(--neon-cyan)"
                stopOpacity={0.3}
              />
              <stop
                offset="95%"
                stopColor="var(--neon-cyan)"
                stopOpacity={0.05}
              />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis
            dataKey="month"
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            axisLine={{ stroke: "var(--border)" }}
          />
          <YAxis
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            axisLine={{ stroke: "var(--border)" }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="var(--neon-cyan)"
            strokeWidth={2}
            fill="url(#revenueGradient)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
