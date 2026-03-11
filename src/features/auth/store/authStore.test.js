import { describe, it, expect, beforeEach } from "vitest";
import useAuthStore from "./authStore";

describe("authStore", () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false });
  });

  it("deve inicializar com estado padrão", () => {
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.accessToken).toBeNull();
    expect(state.refreshToken).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  it("deve definir usuário e tokens com setUser", () => {
    const user = { id: "1", name: "João", email: "joao@email.com", role: "USER" };
    const tokens = { accessToken: "access-abc", refreshToken: "refresh-xyz" };

    useAuthStore.getState().setUser(user, tokens);
    const state = useAuthStore.getState();

    expect(state.user).toEqual(user);
    expect(state.accessToken).toBe("access-abc");
    expect(state.refreshToken).toBe("refresh-xyz");
    expect(state.isAuthenticated).toBe(true);
  });

  it("deve definir null nos tokens quando setUser é chamado sem tokens", () => {
    const user = { id: "1", name: "João", email: "joao@email.com", role: "USER" };
    useAuthStore.getState().setUser(user);
    const state = useAuthStore.getState();

    expect(state.user).toEqual(user);
    expect(state.accessToken).toBeNull();
    expect(state.refreshToken).toBeNull();
    expect(state.isAuthenticated).toBe(true);
  });

  it("deve limpar estado com clearUser", () => {
    const user = { id: "1", name: "João", email: "joao@email.com", role: "USER" };
    useAuthStore.getState().setUser(user, { accessToken: "abc", refreshToken: "xyz" });

    useAuthStore.getState().clearUser();
    const state = useAuthStore.getState();

    expect(state.user).toBeNull();
    expect(state.accessToken).toBeNull();
    expect(state.refreshToken).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  it("deve definir isAuthenticated como false quando user é null", () => {
    useAuthStore.getState().setUser(null);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });
});
