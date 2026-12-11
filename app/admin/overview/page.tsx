import { auth } from "@/auth";
import { getOrderSummary } from "@/lib/actions/order.actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BadgeDollarSign, CreditCard, Shirt, Users } from "lucide-react";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";
import Charts from "./charts";
import { pageTitle } from "@/lib/i18n/server";
import { getLocale, getT } from "@/lib/i18n/server";

export const generateMetadata = pageTitle("adminOverview");

const AdminOverviewPage = async () => {
  const session = await auth();
  if (!session || session.user.role !== "admin") {
    throw new Error("User is not authorized");
  }

  const summary = await getOrderSummary();
  const [t, locale] = await Promise.all([getT(), getLocale()]);

  return (
    <div className="space-y-2">
      <h1 className="h2-bold">{t.admin.dashboard}</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="pb-3 pt-3">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 ">
            <CardTitle className="text-sm font-medium">{t.admin.totalRevenue}</CardTitle>
            <BadgeDollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(
                summary.totalSales._sum.totalPrice?.toString() || "0",
              )}
            </div>
          </CardContent>
        </Card>
        <Card className="pb-3 pt-3">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 ">
            <CardTitle className="text-sm font-medium">{t.admin.sales}</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.ordersCount}</div>
          </CardContent>
        </Card>
        <Card className="pb-3 pt-3">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 ">
            <CardTitle className="text-sm font-medium">{t.admin.customers}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.usersCount}</div>
          </CardContent>
        </Card>
        <Card className="pb-3 pt-3">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 ">
            <CardTitle className="text-sm font-medium">{t.admin.products}</CardTitle>
            <Shirt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{summary.productsCount}</div>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="pb-3 pt-3 col-span-4">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 ">
            <CardTitle className="text-lg font-medium">{t.admin.overview}</CardTitle>
          </CardHeader>
          <CardContent>
            <Charts data={{ salesData: summary.salesData }} />
          </CardContent>
        </Card>
        <Card className="pb-3 pt-3 col-span-3">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 ">
            <CardTitle className="text-lg font-medium">{t.admin.recentSales}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t.admin.buyer}</TableHead>
                  <TableHead>{t.common.date}</TableHead>
                  <TableHead>{t.common.total}</TableHead>
                  <TableHead>{t.common.actions}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {summary.latestSales.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>{order?.user?.name ?? t.common.deletedUser}</TableCell>
                    <TableCell>
                      {formatDateTime(order.createdAt, locale).dateOnly}
                    </TableCell>
                    <TableCell>{formatCurrency(order.totalPrice)}</TableCell>
                    <TableCell>
                      <Link href={`/order/${order.id}`}>{t.common.details}</Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminOverviewPage;
