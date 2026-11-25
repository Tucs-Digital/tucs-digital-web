import { EditorialDashboard } from "@/components/admin/dashboard";
import { adminReadStore } from "@/lib/cms/read";
import { readDashboardOverview } from "@/lib/cms/overview";
import { editorialEnabled } from "@/lib/cms/editorial";

export default async function Dashboard() {
  const store = await adminReadStore();
  const editable = editorialEnabled();
  return <EditorialDashboard overview={await readDashboardOverview(store, editable)} editable={editable} />;
}
