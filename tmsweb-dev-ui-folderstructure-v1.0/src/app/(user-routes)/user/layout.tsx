export default function UserLayout({
  children,
  employee,
  project,
}: {
  children: React.ReactNode;
  employee: React.ReactNode;
  project: React.ReactNode;
}) {
  return (
    <div>
      <main>{children}</main>
      <aside>{employee}</aside>
      <section>{project}</section>
    </div>
  );
}
