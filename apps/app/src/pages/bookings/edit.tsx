import { useForm } from "@refinedev/react-hook-form";
import { useNavigate } from "react-router";
import { EditView } from "@/components/refine-ui/views/edit-view";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const STATUSES = ["new", "quoted", "deposit-paid", "confirmed", "done", "cancelled"] as const;
const TEXT: [string, string][] = [["contactName", "Contact name"], ["email", "Email"], ["phone", "Phone"], ["city", "City"], ["venue", "Venue"]];
const NUMS: [string, string][] = [["crowdSize", "Crowd size"], ["setLengthMinutes", "Set length (minutes)"], ["budgetKes", "Budget (KES)"], ["feeKes", "Fee (KES)"], ["depositKes", "Deposit (KES)"]];

export const BookingEdit = () => {
  const navigate = useNavigate();
  const { refineCore: { onFinish }, ...form } = useForm({ refineCoreProps: {} });
  return (
    <EditView>
      <Form {...form}>
        <form onSubmit={form.handleSubmit((v) => {
          const out: Record<string, unknown> = { ...v };
          for (const [k] of NUMS) { const val = (v as Record<string, string>)[k]; out[k] = val === "" || val == null ? undefined : Number(val); }
          onFinish(out as Record<string, string>);
        })} className="space-y-8">
          <FormField control={form.control} name="eventDate" rules={{ required: "Event date is required" }} render={({ field }) => (
            <FormItem><FormLabel>Event date</FormLabel><FormControl><Input {...field} type="date" value={field.value || ""} /></FormControl><FormMessage /></FormItem>
          )} />
          {TEXT.map(([name, label]) => (
            <FormField key={name} control={form.control} name={name} render={({ field }) => (
              <FormItem><FormLabel>{label}</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
            )} />
          ))}
          {NUMS.map(([name, label]) => (
            <FormField key={name} control={form.control} name={name} render={({ field }) => (
              <FormItem><FormLabel>{label}</FormLabel><FormControl><Input {...field} type="number" value={field.value ?? ""} onChange={(e) => field.onChange(e.target.value)} /></FormControl><FormMessage /></FormItem>
            )} />
          ))}
          <FormField control={form.control} name="notes" render={({ field }) => (
            <FormItem><FormLabel>Notes</FormLabel><FormControl><Textarea {...field} value={field.value || ""} rows={4} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="status" rules={{ required: "Status is required" }} render={({ field }) => (
            <FormItem><FormLabel>Status</FormLabel>
              <Select onValueChange={field.onChange} value={field.value || "new"}>
                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select><FormMessage /></FormItem>
          )} />
          <div className="flex gap-2">
            <Button type="submit" {...form.saveButtonProps} disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Saving..." : "Update"}
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
          </div>
        </form>
      </Form>
    </EditView>
  );
};
