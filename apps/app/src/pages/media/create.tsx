import React from "react";
import { useList } from "@refinedev/core";
import { useNavigate } from "react-router";
import { CreateView } from "@/components/refine-ui/views/create-view";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { API_URL } from "@/providers/constants";

export const MediaCreate = () => {
  const navigate = useNavigate();
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const { result: { data: gigs } } = useList({ resource: "gigs", pagination: { mode: "off" } });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError("");
    const form = new FormData(e.currentTarget);
    const res = await fetch(`${API_URL}/media/upload`, { method: "POST", body: form });
    if (!res.ok) { setError(`Upload failed (${res.status})`); setBusy(false); return; }
    navigate("/media");
  }
  return (
    <CreateView>
      <form onSubmit={onSubmit} className="space-y-8">
        <div className="space-y-2">
          <Label htmlFor="file">Photo or clip</Label>
          <Input id="file" name="file" type="file" accept="image/*,video/*" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="caption">Caption</Label>
          <Input id="caption" name="caption" placeholder="Nairobi show, main set" />
        </div>
        <div className="space-y-2">
          <Label>Gig (optional)</Label>
          <Select name="gigId">
            <SelectTrigger><SelectValue placeholder="No gig" /></SelectTrigger>
            <SelectContent>
              {(gigs ?? []).map((g) => (
                <SelectItem key={String(g.id)} value={String(g.id)}>{String(g.venue)} — {String(g.city)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <div className="flex gap-2">
          <Button type="submit" disabled={busy}>{busy ? "Uploading..." : "Upload"}</Button>
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
        </div>
        <p className="text-sm text-muted-foreground">New uploads start as draft. Publish from the edit page when ready.</p>
      </form>
    </CreateView>
  );
};
