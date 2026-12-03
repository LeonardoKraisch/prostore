/**
 * requireAdmin confere o papel no banco a cada chamada, não só no token JWT:
 * um admin rebaixado perde o acesso na hora, mesmo com o token ainda válido.
 */
jest.mock("server-only", () => ({}));
jest.mock("@/auth", () => ({ auth: jest.fn() }));
jest.mock("@/db/prisma", () => ({ prisma: { user: { findUnique: jest.fn() } } }));

import { auth } from "@/auth";
import { prisma } from "@/db/prisma";
import { requireAdmin, requireAuth } from "@/lib/auth-guard";

const mockAuth = auth as unknown as jest.Mock;
const mockFindUser = prisma.user.findUnique as unknown as jest.Mock;

const session = (role: string) => ({ user: { id: "u1", role } });

describe("requireAuth", () => {
  test("sem sessão, recusa", async () => {
    mockAuth.mockResolvedValue(null);
    await expect(requireAuth()).rejects.toThrow("not authenticated");
  });
});

describe("requireAdmin", () => {
  test("admin no token e no banco: passa", async () => {
    mockAuth.mockResolvedValue(session("admin"));
    mockFindUser.mockResolvedValue({ role: "admin", password: "hash" });
    await expect(requireAdmin()).resolves.toEqual(session("admin"));
  });

  test("token diz admin, mas o banco já rebaixou: recusa", async () => {
    mockAuth.mockResolvedValue(session("admin"));
    mockFindUser.mockResolvedValue({ role: "user", password: "hash" });
    await expect(requireAdmin()).rejects.toThrow("not authorized");
  });

  test("usuário apagado do banco: recusa", async () => {
    mockAuth.mockResolvedValue(session("admin"));
    mockFindUser.mockResolvedValue(null);
    await expect(requireAdmin()).rejects.toThrow("not authorized");
  });

  test("conta sem senha (desativada): recusa", async () => {
    mockAuth.mockResolvedValue(session("admin"));
    mockFindUser.mockResolvedValue({ role: "admin", password: null });
    await expect(requireAdmin()).rejects.toThrow("not authorized");
  });

  test("consulta o banco pelo id da sessão", async () => {
    mockAuth.mockResolvedValue(session("admin"));
    mockFindUser.mockResolvedValue({ role: "admin", password: "hash" });
    await requireAdmin();
    expect(mockFindUser).toHaveBeenCalledWith(expect.objectContaining({ where: { id: "u1" } }));
  });
});
