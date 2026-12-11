import Link from "next/link";
import { APP_NAME } from "@/lib/constants";
import { getAllCategories } from "@/lib/actions/product.actions";
import { getT } from "@/lib/i18n/server";
import { categoryLabel, fmt } from "@/lib/i18n/dictionaries";

const Footer = async () => {
  const currentYear = new Date().getFullYear();
  const categories = await getAllCategories();
  const t = await getT();

  return (
    <footer className="pinstripe mt-8 bg-[hsl(216_48.7%_22.9%)] text-[hsl(216_38.5%_97.5%)] dark:bg-card dark:text-card-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 md:grid-cols-4 md:px-10">
        <div className="md:col-span-2">
          <p className="font-display text-2xl font-bold tracking-tight">
            {APP_NAME}
          </p>
          <p className="mt-3 max-w-sm text-sm opacity-80">
            {t.footer.about}
          </p>
        </div>
        <nav aria-label={t.footer.shop}>
          <h2 className="text-sm font-semibold">{t.footer.shop}</h2>
          <ul className="mt-3 space-y-2 text-sm opacity-80">
            <li>
              <Link href="/search" className="hover:underline">
                {t.footer.allProducts}
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.category}>
                <Link
                  href={`/search?category=${encodeURIComponent(c.category)}`}
                  className="hover:underline"
                >
                  {categoryLabel(t, c.category)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label={t.footer.account}>
          <h2 className="text-sm font-semibold">{t.footer.account}</h2>
          <ul className="mt-3 space-y-2 text-sm opacity-80">
            <li>
              <Link href="/sign-in" className="hover:underline">
                {t.footer.signIn}
              </Link>
            </li>
            <li>
              <Link href="/user/orders" className="hover:underline">
                {t.footer.orders}
              </Link>
            </li>
            <li>
              <Link href="/cart" className="hover:underline">
                {t.footer.cart}
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/15 dark:border-border">
        <p className="mx-auto max-w-7xl px-5 py-5 text-xs opacity-70 md:px-10">
          {fmt(t.footer.rights, { year: currentYear, app: APP_NAME })}
        </p>
      </div>
    </footer>
  );
};

export default Footer;
