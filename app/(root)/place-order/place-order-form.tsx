"use client";

import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import { createOrder } from "@/lib/actions/order.actions";
import { Button } from "@/components/ui/button";
import { Check, Loader } from "lucide-react";
import { useT } from "@/lib/i18n/client";

const PlaceOrderForm = () => {
  const router = useRouter();
  const t = useT();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const res = await createOrder();
    if (res.redirectTo) {
      router.push(res.redirectTo);
    }
  };

  const PlaceOrderButton = () => {
    const { pending } = useFormStatus();
    return (
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? (
          <Loader className="w-4 h-4 animate-spin" />
        ) : (
          <Check className="w-4 h-4" />
        )}{" "}
        {t.checkout.placeOrder}
      </Button>
    );
  };
  return (
    <form onSubmit={handleSubmit} className="w-full">
      <PlaceOrderButton />
    </form>
  );
};

export default PlaceOrderForm;
