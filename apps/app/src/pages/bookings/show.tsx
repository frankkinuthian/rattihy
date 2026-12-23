import { useShow } from "@refinedev/core";
import { ShowView } from "@/components/refine-ui/views/show-view";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export const BookingShow = () => {
  const { result: record } = useShow({});
  const rows: [string, unknown][] = [
    ["Event date", record?.eventDate], ["Contact", record?.contactName], ["Email", record?.email],
    ["Phone", record?.phone], ["City", record?.city], ["Venue", record?.venue],
    ["Crowd size", record?.crowdSize], ["Set length (min)", record?.setLengthMinutes],
    ["Budget (KES)", record?.budgetKes], ["Fee (KES)", record?.feeKes], ["Deposit (KES)", record?.depositKes],
    ["Notes", record?.notes],
  ];
  return (
    <ShowView>
      <Card>
        <CardHeader>
          <CardTitle>{record?.contactName || "Booking"}</CardTitle>
          <CardDescription>
            <Badge variant={record?.status === "new" ? "default" : "secondary"}>{record?.status}</Badge>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {rows.map(([label, value]) => (
            <div key={label}>
              <h4 className="text-sm font-medium mb-2">{label}</h4>
              <p className="text-sm text-muted-foreground">{value == null || value === "" ? "-" : String(value)}</p>
              <Separator className="mt-4" />
            </div>
          ))}
        </CardContent>
      </Card>
    </ShowView>
  );
};
