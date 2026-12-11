import { notFound } from "next/navigation";
import { getUserById } from "@/lib/actions/user.actions";
import UpdateUserForm from "./update-user-form";
import { pageTitle } from "@/lib/i18n/server";
import { getT } from "@/lib/i18n/server";

export const generateMetadata = pageTitle("updateUser");

const AdminUserUpdatePage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  const { id } = await props.params;

  const user = await getUserById(id);

  if (!user) notFound();
  const t = await getT();

  return (
    <div className="space-y-8 max-w-lg mx-auto">
      <h1 className="h2-bold">{t.meta.updateUser}</h1>
      <UpdateUserForm user={user} />
    </div>
  );
};

export default AdminUserUpdatePage;
