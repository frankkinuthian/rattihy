import { useForm } from "@refinedev/react-hook-form";
import { useNavigate } from "react-router";
import { EditView } from "@/components/refine-ui/views/edit-view";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";

const STATUSES = ["draft", "published", "done", "cancelled"] as const;
export const MediaEdit = () => {
  const navigate = useNavigate();
  const { refineCore: { onFinish }, ...form } = useForm({ refineCoreProps: {} });
  return (
    <EditView>
      <Form {...form}>
        <form onSubmit={form.handleSubmit((v) => onFinish(v))} className="space-y-8">
          <FormField control={form.control} name="caption" render={({ field }) => (
            <FormItem><FormLabel>Caption</FormLabel><FormControl><Input {...field} value={field.value || ""} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="gigId" render={({ field }) => (
            <FormItem><FormLabel>Gig ID</FormLabel><FormControl><Input {...field} value={field.value || ""} placeholder="Optional" /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="status" rules={{ required: "Status is required" }} render={({ field }) => (
            <FormItem><FormLabel>Status</FormLabel>
              <Select onValueChange={field.onChange} value={field.value || "draft"}>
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
