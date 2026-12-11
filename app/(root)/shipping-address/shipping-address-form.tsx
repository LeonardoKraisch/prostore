"use client";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import { useTransition } from "react";
import { ShippingAddressProps } from "@/types";
import { shippingAddressSchema } from "@/lib/validators";
import { zodResolver } from "@hookform/resolvers/zod";
import { ControllerRenderProps, useForm, SubmitHandler } from "react-hook-form";
import { z } from "zod";
import { shippingAddressDefaultValues } from "@/lib/constants";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowRight, Loader } from "lucide-react";
import { updateUserAddress } from "@/lib/actions/user.actions";
import { useT } from "@/lib/i18n/client";

type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;

const ShippingAddressForm = ({
  address,
}: {
  address: ShippingAddressProps;
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const t = useT();

  const onSubmit: SubmitHandler<ShippingAddressInput> = async (data) => {
    startTransition(async () => {
      const res = await updateUserAddress(data);

      if (!res.success) {
        toast({
          description: res.message,
          variant: "destructive",
        });
        return;
      }
      router.push("/payment-method");
    });
  };

  const form = useForm<ShippingAddressInput>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: address || shippingAddressDefaultValues,
  });

  return (
    <div>
      <div className="max-w-md mx-auto space-y-4">
        <h1 className="h2-bold mt-4">{t.checkout.shippingTitle}</h1>
        <p className="text-sm text-muted-foreground">
          {t.checkout.shippingText}
        </p>
        <Form {...form}>
          <form
            method="post"
            className="space-y-4"
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <div className="flex flex-col md:flex-row gap-5">
              <FormField
                control={form.control}
                name="fullName"
                render={({
                  field,
                }: {
                  field: ControllerRenderProps<
                    ShippingAddressInput,
                    "fullName"
                  >;
                }) => (
                  <FormItem className="w-full">
                    <FormLabel>{t.checkout.fullName}</FormLabel>
                    <FormControl>
                      <Input placeholder={t.checkout.enterFullName} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="flex flex-col md:flex-row gap-5">
              <FormField
                control={form.control}
                name="streetAddress"
                render={({
                  field,
                }: {
                  field: ControllerRenderProps<
                    ShippingAddressInput,
                    "streetAddress"
                  >;
                }) => (
                  <FormItem className="w-full">
                    <FormLabel>{t.checkout.address}</FormLabel>
                    <FormControl>
                      <Input placeholder={t.checkout.enterAddress} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="flex flex-col md:flex-row gap-5">
              <FormField
                control={form.control}
                name="city"
                render={({
                  field,
                }: {
                  field: ControllerRenderProps<ShippingAddressInput, "city">;
                }) => (
                  <FormItem className="w-full">
                    <FormLabel>{t.checkout.city}</FormLabel>
                    <FormControl>
                      <Input placeholder={t.checkout.enterCity} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="flex flex-col md:flex-row gap-5">
              <FormField
                control={form.control}
                name="postalCode"
                render={({
                  field,
                }: {
                  field: ControllerRenderProps<
                    ShippingAddressInput,
                    "postalCode"
                  >;
                }) => (
                  <FormItem className="w-full">
                    <FormLabel>{t.checkout.postalCode}</FormLabel>
                    <FormControl>
                      <Input placeholder={t.checkout.enterPostalCode} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="flex flex-col md:flex-row gap-5">
              <FormField
                control={form.control}
                name="country"
                render={({
                  field,
                }: {
                  field: ControllerRenderProps<ShippingAddressInput, "country">;
                }) => (
                  <FormItem className="w-full">
                    <FormLabel>{t.checkout.country}</FormLabel>
                    <FormControl>
                      <Input placeholder={t.checkout.enterCountry} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <Loader className="animate-spin h-4 w-4" />
                ) : (
                  <ArrowRight className="h-4 w-4" />
                )}
                {t.common.continue}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default ShippingAddressForm;
