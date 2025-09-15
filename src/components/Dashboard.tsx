"use client";

import { useGoogleSheets } from "@/hooks/useGoogleSheet";
import { KPICard } from "@/components/KPICard";
import { RevenueChart } from "@/components/RevenueChart";
import { StatusChart } from "@/components/StatusChart";
import { ClientTable } from "@/components/ClientTable";
import { Chatbot, WebhookData } from "@/components/ChatBot";
import { Button } from "@/components/ui/button";
import {
  Users,
  Camera,
  DollarSign,
  TrendingUp,
  RefreshCw,
  Activity,
  Zap,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

// ------------------ Types ------------------
export interface ClientData {
  Clients: string;
  "No. of Headshots": string;
  Price: string;
  Status: string;
  Email: string;
}
// -------------------------------------------

const GOOGLE_SHEETS_CSV_URL =
  "https://docs.google.com/spreadsheets/d/1qahb5AkqPkNDkZzBHdmgWPK5TPPVOWdsaHM1ZF78v48/export?format=csv";

export function Dashboard() {
  const { data, loading, error, refetch } = useGoogleSheets(
    GOOGLE_SHEETS_CSV_URL
  );
  const { toast } = useToast();
  const [webhookData, setWebhookData] = useState<WebhookData | null>(null);

  const handleRefresh = async () => {
    await refetch();
    toast({
      title: "Data Refreshed",
      description: "Dashboard data has been updated successfully.",
    });
  };

  const handleWebhookUpdate = (newData: WebhookData) => {
    setWebhookData(newData);
    toast({
      title: "Webhook Data Updated",
      description: "Dashboard updated with webhook data.",
    });
  };

  // ------------------ KPIs ------------------
  const totalClients = data.length;

  const totalHeadshots = data.reduce(
    (sum, item) => sum + parseInt(item["No. of Headshots"] || "0"),
    0
  );

  const totalRevenue = data.reduce((sum, item) => {
    const price = parseFloat(item.Price?.replace(/[^0-9.]/g, "") || "0");
    return sum + price;
  }, 0);

  const completedProjects = data.filter(
    (item) =>
      item.Status?.toLowerCase().includes("complete") ||
      item.Status?.toLowerCase().includes("done")
  ).length;

  const completionRate =
    totalClients > 0 ? Math.round((completedProjects / totalClients) * 100) : 0;

  // ------------------ Loading ------------------
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-background-secondary p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center min-h-screen">
            <div className="glass rounded-lg p-8 text-center">
              <div className="cyber-pulse inline-block p-4 rounded-full bg-primary/20 mb-4">
                <Activity className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                Loading Dashboard
              </h2>
              <p className="text-muted-foreground">
                Fetching real-time data from Google Sheets...
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ------------------ Error ------------------
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-background-secondary p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center min-h-screen">
            <div className="glass rounded-lg p-8 text-center border-destructive/20">
              <div className="p-4 rounded-full bg-destructive/20 mb-4 inline-block">
                <Zap className="w-8 h-8 text-destructive" />
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                Connection Error
              </h2>
              <p className="text-muted-foreground mb-4">{error}</p>
              <Button
                onClick={handleRefresh}
                className="bg-primary hover:bg-primary/80"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Retry Connection
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ------------------ Main Dashboard ------------------
  return (
    <div className="min-h-screen bg-gradient-to-bl from-background to-background cyber-grid">
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold gradient-text mb-2">
              Business Analytics Dashboard
            </h1>
            <p className="text-muted-foreground">
              Real-time insights from your headshot photography business
            </p>
          </div>
          <Button
            onClick={handleRefresh}
            className="glass glass-hover border-primary/20 glow-primary"
            variant="outline"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh Data
          </Button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard
            title="Total Clients"
            value={totalClients}
            change="+12%"
            changeType="positive"
            icon={Users}
            gradient="primary"
          />
          <KPICard
            title="Headshots Completed"
            value={totalHeadshots}
            change="+8%"
            changeType="positive"
            icon={Camera}
            gradient="secondary"
          />
          <KPICard
            title="Total Revenue"
            value={`$${totalRevenue.toLocaleString()}`}
            change="+15%"
            changeType="positive"
            icon={DollarSign}
            gradient="accent"
          />
          <KPICard
            title="Completion Rate"
            value={`${completionRate}%`}
            change="+3%"
            changeType="positive"
            icon={TrendingUp}
            gradient="primary"
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-2">
          <RevenueChart data={data} />
          <StatusChart data={data} />
        </div>

        {/* Client Table */}
        <ClientTable data={data} />

        {/* Footer */}
        <div className="text-center py-6">
          <p className="text-muted-foreground text-sm">
            Dashboard automatically refreshes on page load • Last updated:{" "}
            {new Date().toLocaleTimeString()}
          </p>
          {webhookData && (
            <p className="text-primary text-sm mt-2">
              ✅ Webhook data received:{" "}
              {new Date(webhookData.timestamp).toLocaleTimeString()}
            </p>
          )}
        </div>
      </div>

      {/* Chatbot */}
      <Chatbot onWebhookUpdate={handleWebhookUpdate} />
    </div>
  );
}
