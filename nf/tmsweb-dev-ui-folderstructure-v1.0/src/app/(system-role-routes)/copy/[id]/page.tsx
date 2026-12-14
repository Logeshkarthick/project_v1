
import CopySystemRoleContainer from  "@/features/system-role/containers/CopySystemRoleContainer";
 
export default async function CopySystemRolePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CopySystemRoleContainer roleId={id} />;

}

