import EditSystemRoleContainer from
  "@/features/system-role/containers/EditSystemRoleContainer";

export default async function EditSystemRolePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditSystemRoleContainer roleId={id} />;
}