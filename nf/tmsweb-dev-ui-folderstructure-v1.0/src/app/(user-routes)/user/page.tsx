import UserDatagridContainer from "@/features/users/containers/UserDatagridContainer";
import { UsersContainer } from "@features/users";

export default function UsersPage() {
  return (
    <div>
      <h1>Users</h1>
      {/* <UsersContainer /> */}
      <UserDatagridContainer />
    </div>
  );
}
