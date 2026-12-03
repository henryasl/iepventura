import { ResourceFormPage } from "@/components/admin/resource-form-page";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ResourceFormPage resource="workshops" id={id} />;
}
