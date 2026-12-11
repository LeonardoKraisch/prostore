import ProductForm from "@/components/admin/product-form";
import { getProductById } from "@/lib/actions/product.actions";
import { notFound } from "next/navigation";
import { pageTitle } from "@/lib/i18n/server";
import { getT } from "@/lib/i18n/server";

export const generateMetadata = pageTitle("updateProduct");

const AdminProductUpdatePage = async (props: {
  params: Promise<{
    id: string;
  }>;
}) => {
  const { id } = await props.params;

  const product = await getProductById(id);
  const t = await getT();
  if (!product) {
    return notFound();
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <h1 className="h2-bold">{t.meta.updateProduct}</h1>
      <ProductForm type={"Update"} product={product} productId={id} />
    </div>
  );
};

export default AdminProductUpdatePage;
