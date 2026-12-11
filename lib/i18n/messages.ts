import type { Locale } from "./config";

/**
 * Mensagens do servidor e das validações. O código continua escrevendo em inglês
 * (zod, server actions, erros lançados); a tradução acontece uma vez, na borda:
 * em tr() antes de a action responder e em <FormMessage> no navegador.
 * Assim uma mensagem nova sem tradução aparece em inglês, nunca vazia.
 */
const EXACT: Record<string, string> = {
  // validações (lib/validators.ts)
  "Address must be at least 3 characters long": "O endereço precisa ter pelo menos 3 caracteres",
  "At least one cart item is required": "O carrinho precisa ter pelo menos um item",
  "Brand must be at least 3 characters": "A marca precisa ter pelo menos 3 caracteres",
  "Category must be at least 3 characters": "A categoria precisa ter pelo menos 3 caracteres",
  "City must be at least 3 characters long": "A cidade precisa ter pelo menos 3 caracteres",
  "Confirm your password": "Confirme a sua senha",
  "Country must be at least 3 characters long": "O país precisa ter pelo menos 3 caracteres",
  "Description is required, at least 3 characters long": "A descrição é obrigatória, com pelo menos 3 caracteres",
  "Description must be at least 3 characters": "A descrição precisa ter pelo menos 3 caracteres",
  "Email must be at least 3 characters long": "O e-mail precisa ter pelo menos 3 caracteres",
  "Id is required": "O ID é obrigatório",
  "Image is required": "A imagem é obrigatória",
  "Invalid email address": "E-mail inválido",
  "Invalid payment method": "Forma de pagamento inválida",
  "Invalid role": "Papel inválido",
  "Name is required": "O nome é obrigatório",
  "Name must be at least 3 characters long": "O nome precisa ter pelo menos 3 caracteres",
  "Name must be at least 3 characters": "O nome precisa ter pelo menos 3 caracteres",
  "Password must be at least 6 characters long": "A senha precisa ter pelo menos 6 caracteres",
  "Password must be at least 8 characters long": "A senha precisa ter pelo menos 8 caracteres",
  "Password must be at most 72 characters long": "A senha pode ter no máximo 72 caracteres",
  "Passwords do not match": "As senhas não conferem",
  "Payment method is required": "Escolha uma forma de pagamento",
  "Postal code must be at least 3 characters long": "O CEP precisa ter pelo menos 3 caracteres",
  "Price must be a valid number with up to 2 decimal places": "O preço precisa ser um número com até 2 casas decimais",
  "Product is required": "O produto é obrigatório",
  "Product must have at least one image": "O produto precisa ter pelo menos uma imagem",
  "Quantity must be a positive number": "A quantidade precisa ser positiva",
  "Rating must be at least 1": "A nota mínima é 1",
  "Rating must be at most 5": "A nota máxima é 5",
  "Role is required": "O papel é obrigatório",
  "Session cart ID is required": "Sessão do carrinho ausente",
  "Slug is required": "O slug é obrigatório",
  "Slug must be at least 3 characters": "O slug precisa ter pelo menos 3 caracteres",
  "Title is required, at least 3 characters long": "O título é obrigatório, com pelo menos 3 caracteres",
  "User is required": "O usuário é obrigatório",
  // server actions
  "Cart Session not found": "Sessão do carrinho não encontrada",
  "Product not found": "Produto não encontrado",
  "Not enough stock": "Estoque insuficiente",
  "Cart not found": "Carrinho não encontrado",
  "Item not found": "Item não encontrado",
  "User is not authenticated": "Você precisa entrar na sua conta",
  "User not authenticated": "Você precisa entrar na sua conta",
  "User is not authorized": "Você não tem permissão para isso",
  "User not found": "Usuário não encontrado",
  "Your cart is empty": "Seu carrinho está vazio",
  "No shipping address": "Nenhum endereço de entrega",
  "No payment method": "Nenhuma forma de pagamento",
  "Order not created": "O pedido não foi criado",
  "Order created": "Pedido criado",
  "Order not found": "Pedido não encontrado",
  "Item order created successfully": "Pagamento iniciado",
  "Order is already paid": "O pedido já está pago",
  "PayPal payment not completed": "O pagamento pelo PayPal não foi concluído",
  "Payment completed successfully": "Pagamento concluído",
  "Order deleted successfully": "Pedido excluído",
  "Order paid successfully": "Pedido marcado como pago",
  "Order is already delivered": "O pedido já foi entregue",
  "Order is not paid": "O pedido ainda não foi pago",
  "Order delivered successfully": "Pedido marcado como entregue",
  "Product deleted successfully": "Produto excluído",
  "Product created successfully": "Produto criado",
  "Product updated successfully": "Produto atualizado",
  "Review created successfully": "Avaliação enviada",
  "Signed in successfully": "Você entrou na sua conta",
  "Invalid email or password": "E-mail ou senha inválidos",
  "User signed up successfully": "Conta criada",
  "Address updated successfully": "Endereço atualizado",
  "Payment method updated successfully": "Forma de pagamento atualizada",
  "Profile updated successfully": "Perfil atualizado",
  "You cannot delete yourself": "Você não pode excluir a própria conta",
  "User deleted successfully": "Usuário excluído",
  "User updated successfully": "Usuário atualizado",
  "Something went wrong. Please try again.": "Algo deu errado. Tente de novo.",
};

const PATTERNS: [RegExp, string][] = [
  [/^(.+) added to cart$/, "$1 adicionado ao carrinho"],
  [/^(.+) updated in cart$/, "$1 atualizado no carrinho"],
  [/^(.+) was removed from cart$/, "$1 removido do carrinho"],
  [/^Email already exists\.?$/i, "Este e-mail já está cadastrado."],
  [/^(.+) already exists\.?$/, "$1 já existe."],
];

function translateOne(message: string): string {
  const exact = EXACT[message];
  if (exact) return exact;
  for (const [re, out] of PATTERNS) if (re.test(message)) return message.replace(re, out);
  return message;
}

/** Traduz uma mensagem (ou várias juntas por ". ", como formatError faz com erros do zod). */
export function translateMessage(locale: Locale, message: string): string {
  if (locale === "en" || !message) return message;
  const whole = translateOne(message);
  if (whole !== message) return whole;
  return message
    .split(". ")
    .map((part) => translateOne(part))
    .join(". ");
}

/** Só para testes: todas as mensagens conhecidas. */
export const KNOWN_MESSAGES = Object.keys(EXACT);
