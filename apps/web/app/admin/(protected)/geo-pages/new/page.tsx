import { GeoPageForm } from "@/components/catalog/geo-page-form";
import { getAdminToolsServer } from "@/lib/api/server";

export const dynamic = "force-dynamic";

export default async function NewGeoPagePage() {
  const tools = await getAdminToolsServer("published");

  return (
    <div className="grid gap-5">
      <div>
        <p className="text-sm font-medium text-primary">GEO 页面</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">
          新增 GEO 页面
        </h2>
      </div>
      <GeoPageForm mode="create" tools={tools} />
    </div>
  );
}
