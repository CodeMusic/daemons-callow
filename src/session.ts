// Who is learning, and where: a member by the one sign-in (daemons-kit: the shared keychain, "Sign in as @name?"), or a
// visitor by DAEBOOK's visitor token, kept beside it so every app shows the same handle. The site's address is the build's
// (EXPO_PUBLIC_CALLOW_SITE) or the one typed on SIGN IN.
import { keychain, OneSignIn, type Fetch, type KeyStore } from "@daemons/kit/signin";
import { becomeVisitor, Site } from "./site";

/** the team's prefix and the group every daemon app lists in its entitlements (app.json) */
export const ACCESS_GROUP = "DR37K85CJL.com.codemusic.daemons";
export const BUILT_SITE = (process.env.EXPO_PUBLIC_CALLOW_SITE ?? "").trim();

export type Session = { site: Site; who: string; kind: "member" | "visitor" };

export class Sessions {
  readonly signin: OneSignIn;
  constructor(store: KeyStore = keychain(ACCESS_GROUP), private readonly fetch: Fetch = globalThis.fetch as unknown as Fetch) {
    this.signin = new OneSignIn(store, this.fetch, "callow");
  }
  /** this app's own sign-in, or a visitor kept from before; null: ask */
  async resume(): Promise<Session | null> {
    const k = await this.signin.kept();
    if (k?.tokens.callow) return { site: new Site(k.site, { kind: "member", token: k.tokens.callow }, this.fetch), who: `@${k.name}`, kind: "member" };
    if (k?.visitor && !k.name) return { site: new Site(k.site, { kind: "visitor", token: k.visitor.token }, this.fetch), who: `@${k.visitor.handle}`, kind: "visitor" };
    return null;
  }
  async signIn(site: string, name: string, password: string): Promise<Session> {
    await this.signin.signIn(site, name, password);
    return (await this.resume())!;
  }
  /** the person said yes to "Sign in as @name?" */
  async useFound(): Promise<Session | null> {
    return (await this.signin.useFound()) ? this.resume() : null;
  }
  async visit(site: string): Promise<Session> {
    const had = await this.signin.visitor();
    const v = had ?? await becomeVisitor(site, this.fetch);
    if (!had) await this.signin.keepVisitor(site, v);
    return { site: new Site(site, { kind: "visitor", token: v.token }, this.fetch), who: `@${v.handle}`, kind: "visitor" };
  }
  signOut() { return this.signin.signOutAll(); }
  /** DELETE MY ACCOUNT (the user, 2026-12-15; App Review 5.1.1(v)): a member's own, with the password again. The site
   *  deletes the account, its courses and certificates; then every app's token here is let go. Never the lead's (the site
   *  refuses). Moves into daemons-kit's OneSignIn with its next tag, for every app. */
  async deleteAccount(password: string): Promise<void> {
    const k = await this.signin.kept(), token = k?.tokens.callow;
    if (!k || !token) throw new Error("Sign in first.");
    const r = await this.fetch(`${k.site.replace(/\/+$/, "")}/api/apps/delete-account`, { method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify({ password }) });
    if (r.status !== 200) {
      const j = (await r.json().catch(() => ({}))) as { error?: string };
      throw new Error(j.error ?? `The site answered ${r.status}.`);
    }
    await this.signin.signOutAll();
  }
}
