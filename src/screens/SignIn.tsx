// SIGN IN: the house site's own account (every daemon app's one sign-in), or the house course as a visitor (card C).
// Another app signed in already? Ask before using it.
import { useEffect, useState } from "react";
import { Text, TextInput, View } from "react-native";
import { Daemon, Sheet } from "@daemons/kit/components";
import type { Found } from "@daemons/kit/signin";
import { BUILT_SITE, type Session, type Sessions } from "../session";
import { Button, INK, Page, PAPER, Said, Words } from "./ui";

const field = { borderWidth: 1, borderColor: PAPER.rule, borderRadius: 8, padding: 12, color: INK, backgroundColor: "#fffdf6" } as const;

export function SignIn({ sessions, done }: { sessions: Sessions; done: (s: Session) => void }) {
  const [site, setSite] = useState(BUILT_SITE), [name, setName] = useState(""), [password, setPassword] = useState("");
  const [found, setFound] = useState<Found | null>(null), [said, setSaid] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => { void sessions.signin.found().then(setFound); }, [sessions]);
  const go = async (f: () => Promise<Session | null>) => {
    setBusy(true); setSaid("");
    try { const s = await f(); if (s) done(s); else { setFound(null); setSaid("That sign-in has ended. Sign in again."); } }
    catch (e) { setSaid(e instanceof Error ? e.message : String(e)); }
    finally { setBusy(false); }
  };
  return (
    <Page title="CALLOW SCHOOL">
      <Sheet kind="board">
        <View style={{ alignItems: "center", gap: 8 }}>
          <Daemon id={255} size={88} named={false} />
          <Text style={{ color: "#eef0e6", fontSize: 20, fontStyle: "italic", textAlign: "center" }}>The board, then the book.</Text>
        </View>
      </Sheet>
      {found ? (
        <Sheet>
          <Words>Sign in as <Text style={{ fontWeight: "800" }}>@{found.name}</Text>? You are signed in to {found.from.join(", ").toUpperCase()} on this phone.</Words>
          <View style={{ gap: 8, marginTop: 12 }}>
            <Button label={`SIGN IN AS @${found.name}`} disabled={busy} onPress={() => go(() => sessions.useFound())} />
            <Button label="SOMEONE ELSE" quiet onPress={() => setFound(null)} />
          </View>
        </Sheet>
      ) : (
        <Sheet>
          <View style={{ gap: 10 }}>
            {!BUILT_SITE && <TextInput style={field} placeholder="the house's site, https://..." autoCapitalize="none" autoCorrect={false} keyboardType="url" value={site} onChangeText={setSite} />}
            <TextInput style={field} placeholder="name" autoCapitalize="none" autoCorrect={false} value={name} onChangeText={setName} />
            <TextInput style={field} placeholder="password" secureTextEntry value={password} onChangeText={setPassword} />
            <Button label="SIGN IN" disabled={busy || !site || !name || !password} onPress={() => go(() => sessions.signIn(site, name, password))} />
            <Words dim>One account for every daemon app: the house site's own.</Words>
          </View>
        </Sheet>
      )}
      <Sheet>
        <Words>No account? Take the house course as a visitor. Members can also start courses of their own.</Words>
        <View style={{ marginTop: 10 }}><Button label="VISIT" quiet disabled={busy || !site} onPress={() => go(() => sessions.visit(site))} /></View>
      </Sheet>
      {said ? <Said text={said} /> : null}
    </Page>
  );
}
