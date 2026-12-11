import { getT } from "@/lib/i18n/server";

/**
 * Aviso fixo de loja demonstrativa (projeto de portfólio).
 * Pagamentos rodam em modo de teste: nenhum pedido é real.
 */
const DemoBanner = async () => {
  const t = await getT();
  return (
    <div
      role="note"
      className="w-full border-b bg-secondary px-4 py-2 text-center text-xs text-secondary-foreground sm:text-sm"
    >
      <span
        className="mr-2 inline-block size-1.5 rounded-full bg-thread align-middle"
        aria-hidden
      />
      {t.banner}
    </div>
  );
};

export default DemoBanner;
