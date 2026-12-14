// CERTIFICATES: every certificate held, each drawn by code on the house's paper, the teacher's sprite beside it, its number to check.
import { Text, View } from "react-native";
import { Daemon, Empty, Sheet } from "@daemons/kit/components";
import type { Certificate as C } from "../site";
import { DIM, INK, Page, Words } from "./ui";

export function Certificate({ c, teacher }: { c: C; teacher: { id: number; name: string } }) {
  return (
    <Sheet>
      <View style={{ alignItems: "center", gap: 6 }}>
        <Text style={{ color: INK, letterSpacing: 4, fontWeight: "800" }}>CALLOW SCHOOL</Text>
        <Words>This certifies that <Text style={{ fontWeight: "800" }}>{c.learner}</Text></Words>
        <Words>completed <Text style={{ fontWeight: "800" }}>{c.course}</Text></Words>
        <Words>with the mark <Text style={{ fontWeight: "800" }}>{c.mark} ({c.letter})</Text>, {c.day}</Words>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 6 }}>
          <Daemon id={teacher.id} size={48} named={false} />
          <Words dim>taught by {c.teacher} · examined by THE BOARD</Words>
        </View>
        <Text style={{ color: DIM, fontSize: 12, marginTop: 6 }}>certificate {c.number} · check it at /cs/{c.number}</Text>
      </View>
    </Sheet>
  );
}

/** every certificate the learner holds: the house course's and their own courses' (stage 4), newest first */
export function Certificates(p: { certificates: C[]; teacherOf: (name: string) => { id: number; name: string }; back: () => void }) {
  const all = [...p.certificates].sort((a, b) => b.day.localeCompare(a.day));
  return (
    <Page title="CERTIFICATES" back={p.back}>
      {all.length ? all.map((c) => <Certificate key={c.number} c={c} teacher={p.teacherOf(c.teacher)} />)
        : <Empty here="callow" place="certificates" words="No certificates yet. Pass a final exam at 80 (B-) or better." />}
      <Words dim>A CALLOW SCHOOL certificate is not a real qualification.</Words>
    </Page>
  );
}

export function Review(p: { back: () => void }) {
  return (
    <Page title="REVIEW" back={p.back}>
      <Empty here="callow" place="review" words="No cards due. The house course's review cards come with new courses." />
    </Page>
  );
}
