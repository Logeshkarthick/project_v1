import UsersTable from "../components/UsersTable";
import { getUsers } from "../services/userService";

export default async function UsersContainer() {
  const users = await getUsers();

  return <UsersTable users={users} />;
}
