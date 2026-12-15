// COURSES: the house course and where you are in it, the member's own courses and A NEW COURSE (stage 4), the
// certificate, REVIEW, the MORE DAEMONS APPS row, and a member's DELETE MY ACCOUNT (the password again).
import { useState, type ReactNode } from "react";
import { Alert, Linking, Pressable, Text, TextInput, View } from "react-native";
import { Daemon, MoreApps, Sheet } from "@daemons/kit/components";
import { floorRead, nextLesson, type View as V } from "../site";
import { Button, DIM, INK, Page, Words } from "./ui";

export function Courses(p: { view: V; who: string; member: boolean; open: (to: { floor?: string; lesson?: string; paper?: "quiz" | "exam"; page?: "certificates" | "review" }) => void;
                             enrol: () => void; signOut: () => void; deleteAccount: (password: string) => void; privacy: string; mine: ReactNode }) {
  const [deleting, setDeleting] = useState(false), [password, setPassword] = useState("");
  const confirm = () => password && Alert.alert("Delete your account?", "Your account, courses and certificates are taken down, in every daemon app. This cannot be undone.", [
    { text: "Keep it", style: "cancel" },
    { text: "Delete it", style: "destructive", onPress: () => { p.deleteAccount(password); setPassword(""); setDeleting(false); } },
  ]);
  const v = p.view, next = nextLesson(v), read = v.read?.length ?? 0, all = v.course.floors.reduce((a, f) => a + f.topics.length, 0);
  return (
    <Page title="CALLOW SCHOOL">
      <Sheet>
        <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
          <Daemon id={v.course.teacher.id} size={64} named={false} mood={v.certificate ? "proud" : "glad"} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: INK, fontWeight: "800", letterSpacing: 1 }}>{v.course.title}</Text>
            <Words dim>Taught by {v.course.teacher.name}. Seven floors, the board then the book.</Words>
            {v.enrolled && <Words dim>{read} of {all} lessons read{v.exam?.best ? ` · best exam ${v.exam.best.mark} (${v.exam.best.letter})` : ""}</Words>}
          </View>
        </View>
        <View style={{ marginTop: 12, gap: 8 }}>
          {!v.enrolled ? <Button label="START THE HOUSE COURSE" onPress={p.enrol} />
            : next ? <Button label={`CONTINUE: ${next}`} onPress={() => p.open({ lesson: next })} />
            : <Words>Every lesson is read.</Words>}
          {v.enrolled && v.quiz?.open && <Button label="THE MIDWAY QUIZ" quiet onPress={() => p.open({ paper: "quiz" })} />}
          {v.enrolled && v.exam?.open && <Button label={v.exam.next && Date.parse(v.exam.next) > Date.now() ? `NEXT SITTING ${v.exam.next.slice(0, 10)}` : "SIT THE FINAL EXAM"} quiet
            disabled={!!v.exam.next && Date.parse(v.exam.next) > Date.now()} onPress={() => p.open({ paper: "exam" })} />}
        </View>
      </Sheet>
      {v.enrolled && v.course.floors.map((f) => {
        const r = floorRead(v, f.floor);
        return (
          <Pressable key={f.floor} accessibilityRole="button" onPress={() => p.open({ floor: f.floor })}>
            <Sheet><View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Text style={{ color: INK, fontWeight: "700" }}>{f.floor}  {f.subject}</Text>
              <Text style={{ color: DIM }}>{r.read === r.of ? "✓" : `${r.read}/${r.of}`}</Text>
            </View></Sheet>
          </Pressable>
        );
      })}
      {p.mine}
      <View style={{ flexDirection: "row", gap: 8 }}>
        <View style={{ flex: 1 }}><Button label="CERTIFICATES" quiet onPress={() => p.open({ page: "certificates" })} /></View>
        <View style={{ flex: 1 }}><Button label="REVIEW" quiet onPress={() => p.open({ page: "review" })} /></View>
      </View>
      <MoreApps here="callow" />
      <Words dim>Signed in as {p.who}.</Words>
      <Button label="PRIVACY, AND WHO TO WRITE TO" quiet onPress={() => { void Linking.openURL(p.privacy); }} />
      <Button label="SIGN OUT OF EVERY APP" quiet onPress={p.signOut} />
      {p.member && <Button label="DELETE MY ACCOUNT" quiet onPress={() => setDeleting(!deleting)} />}
      {deleting && (
        <View style={{ gap: 8 }}>
          <TextInput style={{ borderWidth: 1, borderRadius: 8, padding: 12, color: INK, backgroundColor: "#fffdf6" }} placeholder="your password"
                     secureTextEntry textContentType="password" value={password} onChangeText={setPassword} />
          <Button label="Delete my account" disabled={!password} onPress={confirm} />
        </View>
      )}
    </Page>
  );
}
