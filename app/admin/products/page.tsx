import DeleteDialog from "@/components/shared/delete-dialog";
import Pagination from "@/components/shared/pagination";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { deleteProduct, getAllProducts } from "@/lib/actions/product.actions";
import { formatCurrency, formatId } from "@/lib/utils";
import Link from "next/link";
import { getT, pageTitle } from "@/lib/i18n/server";
import { categoryLabel } from "@/lib/i18n/dictionaries";

export const generateMetadata = pageTitle("adminProducts");

const AdminProductsPage = async (props: {
  searchParams: Promise<{
    page: string;
    query: string;
    category: string;
  }>;
}) => {
  const searchParams = await props.searchParams;
  const page = Number(searchParams.page) || 1;
  const searchText = searchParams.query || "";
  const category = searchParams.category || "";

  const t = await getT();
  const products = await getAllProducts({ page, query: searchText, category });

  return (
    <div className="space-y-2">
      <div className="flex-between">
        <div className="flex items-center gap-3">
          <h1 className="h2-bold">{t.admin.products}</h1>
          {searchText && (
            <div>
              {t.common.filteredBy} <i>&quot;{searchText}&quot;</i>{" "}
              <Link href={"/admin/products"}>
                <Button variant="outline" size="sm">
                  {t.common.clearFilter}
                </Button>
              </Link>
            </div>
          )}
        </div>
        <Button asChild variant="default">
          <Link href="/admin/products/create">{t.admin.createProduct}</Link>
        </Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t.common.id}</TableHead>
            <TableHead>{t.common.name}</TableHead>
            <TableHead className="text-right">{t.common.price}</TableHead>
            <TableHead>{t.admin.category}</TableHead>
            <TableHead>{t.admin.stock}</TableHead>
            <TableHead>{t.admin.rating}</TableHead>
            <TableHead className="w-[100px]">{t.common.actions}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.data.map((product) => (
            <TableRow key={product.id}>
              <TableCell>{formatId(product.id)}</TableCell>
              <TableCell>{product.name}</TableCell>
              <TableCell className="text-right">
                {formatCurrency(product.price)}
              </TableCell>
              <TableCell>{categoryLabel(t, product.category)}</TableCell>
              <TableCell>{product.stock}</TableCell>
              <TableCell>{product.rating}</TableCell>
              <TableCell className="flex gap-1">
                <Button asChild variant="outline" size="sm">
                  <Link href={`/admin/products/${product.id}`}>{t.common.edit}</Link>
                </Button>
                <DeleteDialog id={product.id} action={deleteProduct} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {products.totalPages > 1 && (
        <Pagination totalPages={products.totalPages} page={page} />
      )}
    </div>
  );
};

export default AdminProductsPage;
