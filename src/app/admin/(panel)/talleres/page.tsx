import { ResourceListPage } from "@/components/admin/resource-list-page";

export const dynamic = "force-dynamic";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const params = await searchParams;
  return <ResourceListPage resource="workshops" notice={params} />;
}
