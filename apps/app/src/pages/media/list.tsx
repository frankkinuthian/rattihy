import { useTable } from "@refinedev/react-table";
import { createColumnHelper } from "@tanstack/react-table";
import React from "react";
import type { Media } from "@rattihy/types";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { ListView } from "@/components/refine-ui/views/list-view";
import { Badge } from "@/components/ui/badge";
import { EditButton } from "@/components/refine-ui/buttons/edit";
import { ShowButton } from "@/components/refine-ui/buttons/show";
import { DeleteButton } from "@/components/refine-ui/buttons/delete";

type Row = Media & { url?: string };
export const MediaList = () => {
  const columns = React.useMemo(() => {
    const h = createColumnHelper<Row>();
    return [
      h.accessor("kind", { id: "kind", header: "Kind", enableSorting: true }),
      h.accessor("key", { id: "key", header: "File", enableSorting: false,
        cell: ({ row }) => row.original.url
          ? <a className="underline" href={row.original.url} target="_blank" rel="noreferrer">{row.original.key}</a>
          : row.original.key }),
      h.accessor("caption", { id: "caption", header: "Caption", enableSorting: false, cell: ({ getValue }) => getValue() || "-" }),
      h.accessor("gigId", { id: "gigId", header: "Gig", enableSorting: false, cell: ({ getValue }) => getValue() || "-" }),
      h.accessor("status", { id: "status", header: "Status", enableSorting: true,
        cell: ({ getValue }) => <Badge variant={getValue() === "published" ? "default" : "secondary"}>{getValue()}</Badge> }),
      h.display({ id: "actions", header: "Actions", enableSorting: false, size: 290,
        cell: ({ row }) => (
          <div className="flex gap-2">
            <EditButton recordItemId={row.original.id} size="sm" />
            <ShowButton recordItemId={row.original.id} size="sm" />
            <DeleteButton recordItemId={row.original.id} size="sm" />
          </div>
        ) }),
    ];
  }, []);
  const table = useTable({ columns, refineCoreProps: { syncWithLocation: true } });
  return (
    <ListView>
      <DataTable table={table} />
    </ListView>
  );
};
