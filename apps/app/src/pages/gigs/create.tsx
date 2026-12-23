import { useForm } from "@refinedev/react-hook-form";
import { CreateView } from "@/components/refine-ui/views/create-view";
import { GigForm } from "./form";

export const GigCreate = () => {
  const { refineCore: { onFinish }, ...form } = useForm({ refineCoreProps: {} });
  return (
    <CreateView>
      <GigForm form={form} onFinish={(v) => onFinish(v)} submitLabel="Create" />
    </CreateView>
  );
};
