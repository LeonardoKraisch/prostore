import { getAllUsers, deleteUser } from "@/lib/actions/user.actions";
import Pagination from "@/components/shared/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatId } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import DeleteDialog from "@/components/shared/delete-dialog";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { pageTitle } from "@/lib/i18n/server";
import { getT } from "@/lib/i18n/server";

export const generateMetadata = pageTitle("adminUsers");

const AdminUserPage = async (props: {
  searchParams: Promise<{ page: string; query: string }>;
}) => {
  const { page = "1", query: searchText } = await props.searchParams;
  const t = await getT();
  const users = await getAllUsers({ page: Number(page), query: searchText });

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <h1 className="h2-bold">{t.admin.users}</h1>
        {searchText && (
          <div>
            {t.common.filteredBy} <i>&quot;{searchText}&quot;</i>{" "}
            <Link href={"/admin/users"}>
              <Button variant="outline" size="sm">
                {t.common.clearFilter}
              </Button>
            </Link>
          </div>
        )}
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t.common.id}</TableHead>
              <TableHead>{t.common.name}</TableHead>
              <TableHead>{t.common.email}</TableHead>
              <TableHead>{t.admin.role}</TableHead>
              <TableHead>{t.common.actions}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users?.data?.map((user) => (
              <TableRow key={user.id}>
                <TableCell>{formatId(user.id)}</TableCell>
                <TableCell>{user.name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  {user.role === "admin" ? (
                    <Badge variant="destructive">{t.admin.roles.admin}</Badge>
                  ) : (
                    <Badge variant="secondary">{t.admin.roles.user}</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <Button asChild variant={"outline"} size={"sm"}>
                    <Link
                      className="text-blue-500 hover:underline"
                      href={`/admin/users/${user.id}`}
                    >
                      {t.common.edit}
                    </Link>
                  </Button>
                  <DeleteDialog id={user.id} action={deleteUser} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {users.totalPages > 1 && (
          <Pagination page={Number(page) || 1} totalPages={users.totalPages} />
        )}
      </div>
    </div>
  );
};

export default AdminUserPage;
