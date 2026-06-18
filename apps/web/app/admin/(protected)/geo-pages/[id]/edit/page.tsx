import { notFound } from "next/navigation";

import { GeoPageForm } from "@/components/catalog/geo-page-form";
import { getAdminGeoPageServer, getAdminToolsServer } from "@/lib/api/server";

export const dynamic = "force-dynamic";

export default async function EditGeoPagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let data: Awaited<
    Promise<
      [
        Awaited<ReturnType<typeof getAdminGeoPageServer>>,
        Awaited<ReturnType<typeof getAdminToolsServer>>,
      ]
    >
  >;

  try {
    data = await Promise.all([
      getAdminGeoPageServer(id),
      getAdminToolsServer("published"),
    ]);
  } catch {
    notFound();
  }

  const [page, tools] = data;

  return (
    <div className="grid gap-5">
      <div>
        <p className="text-sm font-medium text-primary">GEO 页面</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">
          编辑 GEO 页面
        </h2>
      </div>
      <GeoPageForm mode="edit" page={page} tools={tools} />
    </div>
  );
}
