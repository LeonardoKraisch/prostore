import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ProductProps } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { getT } from "@/lib/i18n/server";

const Hero = async ({ product }: { product?: ProductProps }) => {
  const t = await getT();
  return (
    <section className="grid items-center gap-10 py-8 md:grid-cols-2 md:py-14">
      <div className="max-w-xl">
        <h1 className="font-display text-5xl font-bold leading-[0.95] tracking-tight text-primary sm:text-6xl lg:text-7xl">
          {t.home.heroTitle}
        </h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
          {t.home.heroText}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link
              href={`/search?category=${encodeURIComponent("Shirts")}`}
            >
              {t.home.shopShirts}
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/search">{t.home.browseAll}</Link>
          </Button>
        </div>
      </div>

      {product && (
        <Link
          href={`/product/${product.slug}`}
          className="photo-panel relative block aspect-[4/5] overflow-hidden rounded-md sm:aspect-square"
        >
          <Image
            src={product.images[0]}
            alt={product.name}
            width={900}
            height={900}
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className="absolute inset-0 size-full object-cover"
          />
          <span className="woven-label absolute bottom-5 left-5 max-w-[70%]">
            <span className="text-xs leading-tight text-muted-foreground">
              {product.brand}
            </span>
            <span className="text-sm font-medium leading-snug">
              {product.name}
            </span>
            <span className="font-display text-lg font-semibold leading-tight">
              {formatCurrency(product.price)}
            </span>
          </span>
        </Link>
      )}
    </section>
  );
};

export default Hero;
