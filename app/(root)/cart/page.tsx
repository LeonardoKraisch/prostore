import CartTable from "./cart-table";
import { getMyCart } from "@/lib/actions/cart.actions";
import { pageTitle } from "@/lib/i18n/server";

export const generateMetadata = pageTitle("cart");

const CartPage = async () => {
  const cart = await getMyCart();
  return (
    <div>
      <CartTable cart={cart} />
    </div>
  );
};

export default CartPage;
