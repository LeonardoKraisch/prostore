import ProductForm from "@/components/admin/product-form";
import { pageTitle } from "@/lib/i18n/server";
import { getT } from "@/lib/i18n/server";

export const generateMetadata = pageTitle("createProduct");

const CreateProductPage = async () => {
  const t = await getT();
  return (
    <div>
      <h2 className="h2-bold">{t.admin.createProduct}</h2>
      <ProductForm type="Create" />
    </div>
  );
};

export default CreateProductPage;
