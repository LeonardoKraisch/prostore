import ModeToggle from "./mode-toggle";
import UserButton from "./user-button";
import CartButton from "./cart-button";
import LocaleSwitcher from "./locale-switcher";
import { getLocale, getT } from "@/lib/i18n/server";

const Menu = async () => {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  return (
    <nav aria-label={t.header.account} className="flex items-center gap-1">
      <LocaleSwitcher locale={locale} />
      <ModeToggle />
      <CartButton />
      <UserButton />
    </nav>
  );
};

export default Menu;
