import { useTable } from "@refinedev/react-table";
import { createColumnHelper } from "@tanstack/react-table";
import React from "react";
import type { Gig } from "@rattihy/types";
import { DataTable } from "@/components/refine-ui/data-table/data-table";
import { ListView } from "@/components/refine-ui/views/list-view";
import { Badge } from "@/components/ui/badge";
import { EditButton } from "@/components/refine-ui/buttons/edit";
import { ShowButton } from "@/components/refine-ui/buttons/show";
import { DeleteButton } from "@/components/refine-ui/buttons/delete";

export const GigList = () => {
  const columns = React.useMemo(() => {
    const h = createColumnHelper<Gig>();
    return [
      h.accessor("date", { id: "date", header: "Date", enableSorting: true,
        cell: ({ getValue }) => new Date(getValue()).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) }),
      h.accessor("venue", { id: "venue", header: "Venue", enableSorting: true }),
      h.accessor("city", { id: "city", header: "City", enableSorting: true }),
      h.accessor("country", { id: "country", header: "Country", enableSorting: true }),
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
