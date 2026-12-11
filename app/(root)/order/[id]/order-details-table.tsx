"use client";

import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, formatDateTime, formatId } from "@/lib/utils";
import { OrderProps } from "@/types";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";
import {
  PayPalButtons,
  PayPalScriptProvider,
  usePayPalScriptReducer,
} from "@paypal/react-paypal-js";
import {
  approvePayPalOrder,
  createPayPalOrder,
  updateOrderToPaidCOD,
  deliverOrder,
} from "@/lib/actions/order.actions";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { useTransition } from "react";

import StripePayment from "./stripe-payment";
import { useLocale, useT } from "@/lib/i18n/client";
import { fmt } from "@/lib/i18n/dictionaries";

const OrderDetailsTable = ({
  order,
  stripeClientSecret,
  paypalClientId,
  isAdmin,
}: {
  order: OrderProps;
  stripeClientSecret: string | null;
  paypalClientId: string;
  isAdmin: boolean;
}) => {
  const { toast } = useToast();
  const t = useT();
  const locale = useLocale();
  const {
    shippingAddress,
    orderItems,
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice,
    paymentMethod,
    isDelivered,
    isPaid,
    paidAt,
    deliveredAt,
    id,
  } = order;

  const PrintLoadingState = () => {
    const [{ isPending, isRejected }] = usePayPalScriptReducer();
    let status = "";
    if (isPending) {
      status = t.order.loadingPaypal;
    }
    if (isRejected) {
      status = t.order.failedPaypal;
    }
    return status;
  };

  const handleCreatePayPalOrder = async () => {
    const res = await createPayPalOrder(order.id);

    if (!res.success) {
      toast({ description: res.message, variant: "destructive" });
    }
    return res.data;
  };

  const handleApprovePayPalOrder = async (data: { orderID: string }) => {
    const res = await approvePayPalOrder(order.id, data);

    toast({
      description: res.message,
      variant: res.success ? "default" : "destructive",
    });
  };

  const MarkAsPaidButton = () => {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    return (
      <Button
        type="button"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            const res = await updateOrderToPaidCOD(order.id);
            toast({
              description: res.message,
              variant: res.success ? "default" : "destructive",
            });
          })
        }
      >
        {isPending ? t.common.processing : t.order.markPaid}
      </Button>
    );
  };

  const MarkAsDeliveredButton = () => {
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    return (
      <Button
        type="button"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            const res = await deliverOrder(order.id);
            toast({
              description: res.message,
              variant: res.success ? "default" : "destructive",
            });
          })
        }
      >
        {isPending ? t.common.processing : t.order.markDelivered}
      </Button>
    );
  };

  return (
    <div>
      <h1 className="py-4 text-2xl">{fmt(t.order.title, { id: formatId(id) })}</h1>
      <div className="grid md:grid-cols-3 md:gap-5">
        <div className="col-span-2 space-4-y overflow-x-auto">
          <Card>
            <CardContent className="gap-4 p-4">
              <h2 className="text-xl pb-4">{t.checkout.paymentTitle}</h2>
              <p className="mb-2">{t.checkout.methods[paymentMethod] ?? paymentMethod}</p>
              {isPaid ? (
                <Badge variant="secondary">
                  {fmt(t.common.paidAt, { date: formatDateTime(paidAt!, locale).dateTime })}
                </Badge>
              ) : (
                <Badge variant="destructive">{t.common.notPaid}</Badge>
              )}
            </CardContent>
          </Card>
          <Card className="my-2">
            <CardContent className="gap-4 p-4">
              <h2 className="text-xl pb-4">{t.checkout.shippingTitle}</h2>
              <p className="font-medium">{shippingAddress.fullName}</p>
              <p className="mb-2">
                {shippingAddress.streetAddress}, {shippingAddress.city}{" "}
                {shippingAddress.postalCode}, {shippingAddress.country}
              </p>

              {isDelivered ? (
                <Badge variant="secondary">
                  {fmt(t.common.deliveredAt, { date: formatDateTime(deliveredAt!, locale).dateTime })}
                </Badge>
              ) : (
                <Badge variant="destructive">{t.common.notDelivered}</Badge>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 gap-4">
              <h2 className="text-xl pb-4">{t.checkout.orderItems}</h2>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t.common.item}</TableHead>
                    <TableHead>{t.common.quantity}</TableHead>
                    <TableHead>{t.common.price}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orderItems.map((item) => (
                    <TableRow key={item.slug}>
                      <TableCell>
                        <Link
                          href={`/product/${item.slug}`}
                          className="flex items-center"
                        >
                          <Image
                            src={item.image}
                            alt={item.name}
                            width={50}
                            height={50}
                          />
                          <span className="px-2">{item.name}</span>
                        </Link>
                      </TableCell>
                      <TableCell>
                        <span className="px-2">{item.quantity}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(item.price)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
        <div>
          <Card>
            <CardContent className="p-4 gap-4 space-y-4">
              <div className="flex justify-between">
                <div>{t.common.items}</div>
                <div>{formatCurrency(itemsPrice)}</div>
              </div>
              <div className="flex justify-between">
                <div>{t.common.tax}</div>
                <div>{formatCurrency(taxPrice)}</div>
              </div>
              <div className="flex justify-between">
                <div>{t.common.shipping}</div>
                <div>{formatCurrency(shippingPrice)}</div>
              </div>
              <div className="flex justify-between">
                <div>{t.common.total}</div>
                <div>{formatCurrency(totalPrice)}</div>
              </div>
              {!isPaid && paymentMethod === "PayPal" && (
                <PayPalScriptProvider
                  options={{
                    clientId: paypalClientId,
                    currency: "BRL",
                  }}
                >
                  <PrintLoadingState />
                  <PayPalButtons
                    createOrder={handleCreatePayPalOrder}
                    onApprove={handleApprovePayPalOrder}
                  />
                </PayPalScriptProvider>
              )}

              {isAdmin && !isPaid && paymentMethod === "COD" && (
                <MarkAsPaidButton />
              )}

              {!isPaid && paymentMethod === "Stripe" && stripeClientSecret && (
                <StripePayment
                  clientSecret={stripeClientSecret}
                  priceInCents={Math.round(Number(totalPrice) * 100)}
                  orderId={id}
                />
              )}

              {isAdmin && !isDelivered && <MarkAsDeliveredButton />}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsTable;
