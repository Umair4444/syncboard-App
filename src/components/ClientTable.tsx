import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ClientData } from "@/hooks/useGoogleSheet";
import { Mail, User, Camera, DollarSign } from "lucide-react";

interface ClientTableProps {
  data: ClientData[];
}

export function ClientTable({ data }: ClientTableProps) {
  const getStatusBadge = (status: string) => {
    const statusLower = status?.toLowerCase() || "unknown";

    if (statusLower.includes("complete") || statusLower.includes("done")) {
      return (
        <Badge className="bg-success/20 text-success border-success/30 hover:bg-success/30">
          Completed
        </Badge>
      );
    }
    if (statusLower.includes("progress") || statusLower.includes("active")) {
      return (
        <Badge className="bg-neon-cyan/20 text-neon-cyan border-neon-cyan/30 hover:bg-neon-cyan/30">
          In Progress
        </Badge>
      );
    }
    if (statusLower.includes("pending") || statusLower.includes("waiting")) {
      return (
        <Badge className="bg-warning/20 text-warning border-warning/30 hover:bg-warning/30">
          Pending
        </Badge>
      );
    }
    if (statusLower.includes("cancel")) {
      return (
        <Badge className="bg-destructive/20 text-destructive border-destructive/30 hover:bg-destructive/30">
          Cancelled
        </Badge>
      );
    }

    return <Badge variant="secondary">{status || "Unknown"}</Badge>;
  };

  const formatPrice = (price: string) => {
    const numPrice = parseFloat(price?.replace(/[^0-9.]/g, "") || "0");
    return numPrice > 0 ? `$${numPrice.toLocaleString()}` : "N/A";
  };

  return (
    <div className="glass glass-hover rounded-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            Client Overview
          </h3>
          <p className="text-sm text-muted-foreground">
            Detailed client information and project status
          </p>
        </div>
      </div>

      {/* Scrollable table wrapper */}
      <div className="rounded-lg border border-glass-border overflow-hidden border-muted">
        <div className="max-h-[400px] overflow-y-auto">
          {" "}
          {/* 👈 scrollable */}
          <Table>
            <TableHeader>
              <TableRow className="bg-glass/50 hover:bg-glass border-muted">
                <TableHead className="text-primary font-semibold text-center py-2">
                  <div className="flex items-center justify-center gap-2">
                    <User className="w-4 h-4" />
                    Client
                  </div>
                </TableHead>
                <TableHead className="text-primary font-semibold text-center">
                  <div className="flex items-center justify-center gap-2">
                    <Camera className="w-4 h-4" />
                    Headshots
                  </div>
                </TableHead>
                <TableHead className="text-primary font-semibold text-center">
                  <div className="flex items-center justify-center gap-2">
                    <DollarSign className="w-4 h-4" />
                    Price
                  </div>
                </TableHead>
                <TableHead className="text-primary font-semibold text-center">
                  Status
                </TableHead>
                <TableHead className="text-primary font-semibold text-center">
                  <div className="flex items-center justify-center gap-2">
                    <Mail className="w-4 h-4" />
                    Email
                  </div>
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {data.length > 0 ? (
                data.map(
                  (
                    client,
                    index // 👈 only show 10 rows
                  ) => (
                    <TableRow
                      key={index}
                      className="hover:bg-glass/30 transition-colors border-muted"
                    >
                      <TableCell className="font-medium text-foreground text-center py-4">
                        {client.Clients || "N/A"}
                      </TableCell>
                      <TableCell className="text-neon-cyan font-semibold text-center">
                        {client["No. of Headshots"] || "0"}
                      </TableCell>
                      <TableCell className="text-neon-purple font-semibold text-center">
                        {formatPrice(client.Price)}
                      </TableCell>
                      <TableCell className="text-center">
                        {getStatusBadge(client.Status)}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-center">
                        {client.Email || "N/A"}
                      </TableCell>
                    </TableRow>
                  )
                )
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-8 text-muted-foreground"
                  >
                    No client data available. Check your Google Sheets
                    connection.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
