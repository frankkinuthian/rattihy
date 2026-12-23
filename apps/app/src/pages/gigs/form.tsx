import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const STATUSES = ["draft", "published", "done", "cancelled"] as const;
const text = (name: string, label: string, required = true, type = "text") => ({ name, label, required, type });

export const FIELDS = [
  text("date", "Date", true, "date"),
  text("venue", "Venue"),
  text("city", "City"),
  text("country", "Country"),
  text("ticketUrl", "Ticket URL", false, "url"),
  text("rsvpUrl", "RSVP URL", false, "url"),
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function GigFields({ form }: { form: any }) {
  return (
    <>
      {FIELDS.map((f) => (
        <FormField key={f.name} control={form.control} name={f.name}
          rules={f.required ? { required: `${f.label} is required` } : undefined}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{f.label}</FormLabel>
              <FormControl><Input {...field} type={f.type} value={field.value || ""} placeholder={f.label} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
      ))}
      <FormField control={form.control} name="status" rules={{ required: "Status is required" }}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Status</FormLabel>
            <Select onValueChange={field.onChange} value={field.value || "draft"}>
              <FormControl><SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger></FormControl>
              <SelectContent>
                {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )} />
    </>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function GigForm({ form, onFinish, submitLabel }: { form: any; onFinish: (v: Record<string, string>) => void; submitLabel: string }) {
  const navigate = useNavigate();
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onFinish)} className="space-y-8">
        <GigFields form={form} />
        <div className="flex gap-2">
          <Button type="submit" {...form.saveButtonProps} disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Saving..." : submitLabel}
          </Button>
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
        </div>
      </form>
    </Form>
  );
}
