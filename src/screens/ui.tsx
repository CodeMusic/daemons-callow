// The few pieces every screen uses: the page, a title, a button, a row. The house's paper and its type, from the kit.
import type { ReactNode } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { sheetLook } from "@daemons/kit/components";

export const PAPER = sheetLook("paper");
export const BOARD = sheetLook("board");
export const INK = PAPER.ink, DIM = "#6b6252", DESK = "#e9e3d3";

export function Page({ title, back, children }: { title: string; back?: () => void; children: ReactNode }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: DESK }}>
      <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 10 }}>
        {back && <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={back} hitSlop={12}><Text style={{ fontSize: 22, color: INK, marginRight: 12 }}>‹</Text></Pressable>}
        <Text accessibilityRole="header" style={{ flex: 1, fontSize: 15, fontWeight: "800", letterSpacing: 2, color: INK }}>{title}</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 14 }}>{children}</ScrollView>
    </SafeAreaView>
  );
}

export function Button({ label, onPress, quiet, disabled }: { label: string; onPress: () => void; quiet?: boolean; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
      style={{ paddingVertical: 12, paddingHorizontal: 16, borderRadius: 9, alignItems: "center", opacity: disabled ? 0.45 : 1,
               backgroundColor: quiet ? "transparent" : INK, borderWidth: 1, borderColor: INK }}>
      <Text style={{ color: quiet ? INK : PAPER.bg, fontWeight: "700", letterSpacing: 1 }}>{label}</Text>
    </Pressable>
  );
}

export const Words = ({ children, dim, size }: { children: ReactNode; dim?: boolean; size?: number }) =>
  <Text style={{ color: dim ? DIM : INK, fontSize: size ?? 15, lineHeight: (size ?? 15) * 1.45 }}>{children}</Text>;

export const Said = ({ text }: { text: string }) => <Text style={{ color: "#a33", marginVertical: 4 }}>{text}</Text>;
