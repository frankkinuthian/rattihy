import { useShow } from "@refinedev/core";
import { ShowView } from "@/components/refine-ui/views/show-view";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const MediaShow = () => {
  const { result: record } = useShow({});
  const url = record?.url as string | undefined;
  return (
    <ShowView>
      <Card>
        <CardHeader>
          <CardTitle>{record?.caption || record?.key || "Media"}</CardTitle>
          <CardDescription>
            <div className="flex items-center gap-4">
              <Badge variant={record?.status === "published" ? "default" : "secondary"}>{record?.status}</Badge>
              <span className="text-sm text-muted-foreground">{record?.kind} · {record?.key}</span>
            </div>
          </CardDescription>
        </CardHeader>
        <CardContent>
          {url && record?.kind === "photo" && <img src={url} alt={record?.caption || ""} className="max-h-96 w-auto" />}
          {url && record?.kind === "clip" && <video src={url} controls className="max-h-96 w-auto" />}
          {!url && <p className="text-sm text-muted-foreground">No preview.</p>}
        </CardContent>
      </Card>
    </ShowView>
  );
};
