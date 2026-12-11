import { getMyOrders } from "@/lib/actions/order.actions";
import { formatCurrency, formatDateTime, formatId } from "@/lib/utils";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Pagination from "@/components/shared/pagination";
import { pageTitle } from "@/lib/i18n/server";
import { getLocale, getT } from "@/lib/i18n/server";
import { fmt } from "@/lib/i18n/dictionaries";

export const generateMetadata = pageTitle("myOrders");

const OrdersPage = async (props: {
  searchParams: Promise<{ page: string }>;
}) => {
  const page = Number((await props.searchParams).page) || 1;

  const orders = await getMyOrders({ page });
  const [t, locale] = await Promise.all([getT(), getLocale()]);

  return (
    <div className="space-y-2">
      <h2 className="h2-bold">{t.user.orders}</h2>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t.common.id}</TableHead>
              <TableHead>{t.common.date}</TableHead>
              <TableHead>{t.common.total}</TableHead>
              <TableHead>{t.common.paid}</TableHead>
              <TableHead>{t.common.delivered}</TableHead>
              <TableHead>{t.common.actions}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.data.map((order) => (
              <TableRow key={order.id}>
                <TableCell>{formatId(order.id)}</TableCell>
                <TableCell>
                  {formatDateTime(order.createdAt, locale).dateTime}
                </TableCell>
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
                  <Link
                    className="text-blue-500 hover:underline"
                    href={`/order/${order.id}`}
                  >
                    {t.common.details}
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {orders.totalPages > 1 && (
          <Pagination page={page || 1} totalPages={orders.totalPages} />
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
