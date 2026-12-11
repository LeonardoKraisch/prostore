import Image from "next/image";
import loader from "@/assets/loader.gif";
import { getT } from "@/lib/i18n/server";

const LoadingPage = async () => {
  const t = await getT();
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        width: "100vw",
      }}
    >
      <Image src={loader} height={150} width={150} alt={t.loading} />
    </div>
  );
};

export default LoadingPage;
