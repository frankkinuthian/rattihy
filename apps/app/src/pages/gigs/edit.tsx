import { useForm } from "@refinedev/react-hook-form";
import { EditView } from "@/components/refine-ui/views/edit-view";
import { GigForm } from "./form";

export const GigEdit = () => {
  const { refineCore: { onFinish }, ...form } = useForm({ refineCoreProps: {} });
  return (
    <EditView>
      <GigForm form={form} onFinish={(v) => onFinish(v)} submitLabel="Update" />
    </EditView>
  );
};
