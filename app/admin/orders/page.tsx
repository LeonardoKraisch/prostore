import { auth } from "@/auth";
import DeleteDialog from "@/components/shared/delete-dialog";
import Pagination from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { deleteOrder, getAllOrders } from "@/lib/actions/order.actions";
import { formatCurrency, formatDateTime, formatId } from "@/lib/utils";
import Link from "next/link";
import { pageTitle } from "@/lib/i18n/server";
import { getLocale, getT } from "@/lib/i18n/server";
import { fmt } from "@/lib/i18n/dictionaries";

export const generateMetadata = pageTitle("adminOrders");

const AdminOrdersPage = async (props: {
  searchParams: Promise<{ page: string; query: string }>;
}) => {
  const { page = "1", query: searchText } = await props.searchParams;

  const session = await auth();
  if (!session || session.user.role !== "admin") {
    throw new Error("User is not authorized");
  }
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const orders = await getAllOrders({ page: Number(page), query: searchText });
  if (!orders || !orders.data) {
    throw new Error("Failed to fetch orders");
  }
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <h1 className="h2-bold">{t.admin.orders}</h1>
        {searchText && (
          <div>
            {t.common.filteredBy} <i>&quot;{searchText}&quot;</i>{" "}
            <Link href={"/admin/orders"}>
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
              <TableHead>{t.common.date}</TableHead>
              <TableHead>{t.admin.buyer}</TableHead>
              <TableHead>{t.common.total}</TableHead>
              <TableHead>{t.common.paid}</TableHead>
              <TableHead>{t.common.delivered}</TableHead>
              <TableHead>{t.common.actions}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders?.data?.map((order) => (
              <TableRow key={order.id}>
                <TableCell>{formatId(order.id)}</TableCell>
                <TableCell>
                  {formatDateTime(order.createdAt, locale).dateTime}
                </TableCell>
                <TableCell>{order.user?.name ?? t.common.deletedUser}</TableCell>
                <TableCell>{formatCurrency(order.totalPrice)}</TableCell>
                <TableCell>
                  {order.isPaid && order.paidAt
                    ? fmt(t.common.paidAt, {
                        date: formatDateTime(order.paidAt, locale).dateTime,
                      })
                    : t.common.notPaid}
                </TableCell>
                <TableCell>
                  {order.isDelivered && order.deliveredAt
                    ? fmt(t.common.deliveredAt, {
                        date: formatDateTime(order.deliveredAt, locale).dateTime,
                      })
                    : t.common.notDelivered}
                </TableCell>
                <TableCell>
                  <Button asChild variant={"outline"} size={"sm"}>
                    <Link
                      className="text-blue-500 hover:underline"
                      href={`/order/${order.id}`}
                    >
                      {t.common.details}
                    </Link>
                  </Button>
                  <DeleteDialog id={order.id} action={deleteOrder} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {orders.totalPages > 1 && (
          <Pagination page={Number(page) || 1} totalPages={orders.totalPages} />
        )}
      </div>
    </div>
  );
};

export default AdminOrdersPage;
