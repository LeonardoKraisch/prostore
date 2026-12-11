import ProductCard from "@/components/shared/product/product-card";
import { Button } from "@/components/ui/button";
import {
  getAllProducts,
  getAllCategories,
} from "@/lib/actions/product.actions";
import Link from "next/link";
import { getT } from "@/lib/i18n/server";
import { categoryLabel, fmt, type Dictionary } from "@/lib/i18n/dictionaries";

export async function generateMetadata(props: {
  searchParams: Promise<{
    q: string;
    category: string;
    price: string;
    rating: string;
  }>;
}) {
  const {
    q = "all",
    category = "all",
    price = "all",
    rating = "all",
  } = await props.searchParams;

  const isQuerySet = q && q !== "all" && q.trim() !== "";
  const isCategorySet =
    category && category !== "all" && category.trim() !== "";
  const isPriceSet = price && price !== "all" && price.trim() !== "";
  const isRatingSet = rating && rating !== "all" && rating.trim() !== "";

  const t = await getT();
  if (isQuerySet || isCategorySet || isPriceSet || isRatingSet) {
    const parts = [
      isQuerySet && q,
      isCategorySet && `${t.search.category}: ${categoryLabel(t, category)}`,
      isPriceSet && `${t.search.price}: ${price}`,
      isRatingSet && `${t.search.rating}: ${rating}+`,
    ].filter(Boolean);
    return { title: `${t.search.title}: ${parts.join(" · ")}` };
  }
  return { title: t.meta.search };
}

const PRICE_RANGES = ["1-50", "51-100", "101-200", "201-500", "501-1000"];
const RATINGS = ["4", "3", "2", "1"];
const SORTS = ["newest", "lowest", "highest", "rating"] as const;

const filterOptions = (t: Dictionary) => ({
  prices: PRICE_RANGES.map((value) => {
    const [min, max] = value.split("-");
    return { value, name: fmt(t.search.priceRange, { min, max }) };
  }),
  ratings: RATINGS.map((value) => ({
    value,
    name: fmt(value === "1" ? t.search.star : t.search.stars, { n: value }),
  })),
  sortOrders: SORTS.map((value) => ({ value, label: t.search.sorts[value] })),
});

const FilterGroup = ({
  title,
  items,
}: {
  title: string;
  items: { label: string; href: string; active: boolean }[];
}) => (
  <div>
    <h2 className="mb-2 text-sm font-semibold">{title}</h2>
    <ul className="space-y-0.5">
      {items.map((item) => (
        <li key={item.href}>
          <Link
            href={item.href}
            aria-current={item.active ? "true" : undefined}
            className={
              item.active
                ? "block rounded px-2 py-1 text-sm font-medium bg-secondary text-secondary-foreground"
                : "block rounded px-2 py-1 text-sm text-muted-foreground hover:text-foreground"
            }
          >
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

const SearchPage = async (props: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    price?: string;
    rating?: string;
    sort?: string;
    page?: string;
  }>;
}) => {
  const {
    q = "all",
    category = "all",
    price = "all",
    rating = "all",
    sort = "newest",
    page = "1",
  } = await props.searchParams;

  const getFilterUrl = ({
    c,
    s,
    p,
    r,
    pg,
  }: {
    c?: string;
    s?: string;
    p?: string;
    r?: string;
    pg?: string;
  }) => {
    const params = {
      q,
      category,
      price,
      rating,
      sort,
      page,
    };
    if (c) params.category = c;
    if (p) params.price = p;
    if (r) params.rating = r;
    if (s) params.sort = s;
    if (pg) params.page = pg;
    return `/search?${new URLSearchParams(params).toString()}`;
  };

  const categories = await getAllCategories();
  const t = await getT();
  const { prices, ratings, sortOrders } = filterOptions(t);

  const products = await getAllProducts({
    query: q,
    category: category,
    price: price,
    rating: rating,
    sort: sort,
    page: Number(page),
    limit: 12,
  });
  const isSet = (v: string) => v !== "all" && v !== "";
  const hasFilters = [q, category, price, rating].some(isSet);
  const activeFilters = [
    isSet(q) && isSet(category) && `“${q}”`,
    isSet(price) && prices.find((p) => p.value === price)?.name,
    isSet(rating) && ratings.find((r) => r.value === rating)?.name,
  ].filter(Boolean) as string[];

  const heading = isSet(category)
    ? categoryLabel(t, category)
    : isSet(q)
      ? fmt(t.search.resultsFor, { q })
      : t.search.allProducts;

  return (
    <div className="grid gap-8 md:grid-cols-[200px_1fr] lg:gap-12">
      <aside className="space-y-6 md:pt-2" aria-label={t.search.filters}>
        <FilterGroup
          title={t.search.category}
          items={[
            {
              label: t.search.all,
              href: getFilterUrl({ c: "all" }),
              active: !isSet(category),
            },
            ...categories.map((c) => ({
              label: categoryLabel(t, c.category),
              href: getFilterUrl({ c: String(c.category) }),
              active: category === String(c.category),
            })),
          ]}
        />
        <FilterGroup
          title={t.search.price}
          items={[
            { label: t.search.any, href: getFilterUrl({ p: "all" }), active: !isSet(price) },
            ...prices.map((p) => ({
              label: p.name,
              href: getFilterUrl({ p: p.value }),
              active: price === p.value,
            })),
          ]}
        />
        <FilterGroup
          title={t.search.rating}
          items={[
            { label: t.search.any, href: getFilterUrl({ r: "all" }), active: !isSet(rating) },
            ...ratings.map((r) => ({
              label: r.name,
              href: getFilterUrl({ r: r.value }),
              active: rating === r.value,
            })),
          ]}
        />
      </aside>

      <div>
        <div className="flex flex-col gap-4 border-b pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="h2-bold">{heading}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {products.totalCount === 0
                ? t.search.noProducts
                : `${products.totalCount} ${products.totalCount === 1 ? t.search.product : t.search.products}`}
              {activeFilters.length > 0 &&
                fmt(t.search.forFilters, { filters: activeFilters.join(", ") })}
              {hasFilters && (
                <>
                  {" "}
                  <Link
                    href="/search"
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {t.search.clearFilters}
                  </Link>
                </>
              )}
            </p>
          </div>
          <nav aria-label={t.search.sort} className="flex flex-wrap gap-1 text-sm">
            {sortOrders.map((s) => (
              <Link
                key={s.value}
                href={getFilterUrl({ s: s.value })}
                aria-current={sort === s.value ? "true" : undefined}
                className={
                  sort === s.value
                    ? "rounded-full bg-primary px-3 py-1 font-medium text-primary-foreground"
                    : "rounded-full px-3 py-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
                }
              >
                {s.label}
              </Link>
            ))}
          </nav>
        </div>

        {products.data.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-display text-xl font-semibold">
              {t.search.nothing}
            </p>
            <p className="mt-2 text-muted-foreground">
              {t.search.tryDifferent}
            </p>
            <Button asChild className="mt-6">
              <Link href="/search">{t.search.clearFilters}</Link>
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-3">
            {products.data.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                priority={index < 3}
              />
            ))}
          </div>
        )}

        {products.totalPages > 1 && (
          <nav
            aria-label={t.search.pagination}
            className="mt-12 flex items-center justify-center gap-2 text-sm"
          >
            {Array.from({ length: products.totalPages }, (_, i) => i + 1).map(
              (n) => (
                <Link
                  key={n}
                  href={getFilterUrl({ pg: String(n) })}
                  aria-current={Number(page) === n ? "page" : undefined}
                  className={
                    Number(page) === n
                      ? "flex size-9 items-center justify-center rounded-full bg-primary font-medium text-primary-foreground"
                      : "flex size-9 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary"
                  }
                >
                  {n}
                </Link>
              ),
            )}
          </nav>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
