import { useShow } from "@refinedev/core";
import { ShowView } from "@/components/refine-ui/views/show-view";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export const GigShow = () => {
  const { result: record } = useShow({});
  const rows: [string, string | undefined][] = [
    ["Date", record?.date], ["Venue", record?.venue], ["City", record?.city],
    ["Country", record?.country], ["Ticket URL", record?.ticketUrl], ["RSVP URL", record?.rsvpUrl],
  ];
  return (
    <ShowView>
      <Card>
        <CardHeader>
          <CardTitle>{record?.venue || "Gig"}</CardTitle>
          <CardDescription>
            <div className="flex items-center gap-4">
              <Badge variant={record?.status === "published" ? "default" : "secondary"}>{record?.status}</Badge>
              <span className="text-sm text-muted-foreground">ID: {record?.id}</span>
            </div>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {rows.map(([label, value]) => (
            <div key={label}>
              <h4 className="text-sm font-medium mb-2">{label}</h4>
              <p className="text-sm text-muted-foreground">{value || "-"}</p>
              <Separator className="mt-4" />
            </div>
          ))}
        </CardContent>
      </Card>
    </ShowView>
  );
};
