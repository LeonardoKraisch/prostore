import { auth } from "@/auth";
import { getMyCart } from "@/lib/actions/cart.actions";
import { getUserById } from "@/lib/actions/user.actions";
import { redirect } from "next/navigation";
import { ShippingAddressProps } from "@/types";
import ShippingAddressForm from "./shipping-address-form";
import CheckoutSteps from "@/components/shared/checkout-steps";
import { pageTitle } from "@/lib/i18n/server";

export const generateMetadata = pageTitle("shippingAddress");

const ShippingAddressPage = async () => {
  const cart = await getMyCart();

  if (!cart) {
    redirect("/cart");
  }

  const session = await auth();

  const userId = session?.user?.id;

  if (!userId) redirect("/sign-in");

  const user = await getUserById(userId);

  return (
    <div>
      <CheckoutSteps current={1} />
      <ShippingAddressForm address={user?.address as ShippingAddressProps} />
    </div>
  );
};

export default ShippingAddressPage;
