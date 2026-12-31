import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useJobs } from "./offline";
import Screenshot from "./Screenshot";
import ImageViewer from "./ImageViewer";

const STATUS = {
  Applied: "#4F46E5",
  Interview: "#B45309",
  Offer: "#047857",
  Rejected: "#BE123C",
  "No Response": "#64748B",
  "Missed Interview": "#C2410C",
  Declined: "#7E22CE",
};
const TINT = {
  Applied: "#E9E8FD",
  Interview: "#FDF0D5",
  Offer: "#DAF3E8",
  Rejected: "#FDE4EA",
  "No Response": "#E8ECF2",
  "Missed Interview": "#FFEDD5",
  Declined: "#F3E8FF",
};
const SOON = "Opening soon";
const daysUntil = (d) =>
  Math.round((Date.parse(d) - Date.parse(today())) / 86400000);
const opens = (d) => {
  const n = daysUntil(d);
  if (Number.isNaN(n)) return "";
  if (n < 0) return "Should be open";
  return n === 0 ? "Opens today" : n === 1 ? "Opens tomorrow" : `In ${n} days`;
};
const AVATARS = [
  "#4F46E5",
  "#0E7490",
  "#B45309",
  "#047857",
  "#9D174D",
  "#6D28D9",
];
const colorFor = (name) =>
  AVATARS[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATARS.length];
const nice = (d) => {
  const t = new Date(`${d}T00:00:00`);
  return Number.isNaN(t.getTime()) ? d : t.toDateString().slice(4);
};
const ago = (d) => {
  const n = daysSince(d);
  return Number.isNaN(n)
    ? ""
    : n === 0
      ? "Today"
      : n === 1
        ? "Yesterday"
        : `${n} days ago`;
};
const today = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const daysSince = (date) =>
  Math.max(0, Math.round((Date.parse(today()) - Date.parse(date)) / 86400000));
const blank = () => ({
  company: "",
  position: "",
  appliedOn: today(),
  status: "Applied",
  location: "",
  link: "",
  details: "",
});
const FIELDS = [
  ["company", "Company"],
  ["position", "Position"],
  ["appliedOn", "Applied on (year-month-day)"],
  ["location", "Location"],
  ["link", "Job link"],
  ["details", "Details and notes"],
];

export default function App() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [form, setForm] = useState(null);
  const [tab, setTab] = useState("applied");

  const {
    jobs,
    waiting,
    busy,
    offline,
    sync,
    save: saveJob,
    remove: removeJob,
  } = useJobs();
  const [picking, setPicking] = useState(null);
  const [viewing, setViewing] = useState(null);

  function save() {
    if (!form.company.trim() || !form.position.trim())
      return Alert.alert("Add the company and position");
    const t = Date.parse(form.appliedOn);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.appliedOn) || Number.isNaN(t))
      return Alert.alert("Write the date as YYYY-MM-DD");
    saveJob(form);
    setTab(form.status === SOON ? "soon" : "applied");
    setFilter("All");
    setForm(null);
  }

  function change(status) {
    saveJob({ ...picking, status });
    setPicking(null);
  }

  const remove = () =>
    Alert.alert("Delete this entry?", form.company, [
      { text: "Keep" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          removeJob(form._id);
          setForm(null);
        },
      },
    ]);

  const soon = tab === "soon";
  const applied = jobs.filter((j) => j.status !== SOON);
  const upcoming = jobs.filter((j) => j.status === SOON);
  const shown = (
    soon
      ? [...upcoming].sort((x, y) => x.appliedOn.localeCompare(y.appliedOn))
      : applied
  ).filter(
    (j) =>
      (soon ||
        filter === "All" ||
        j.status === filter ||
        (filter === "Interviewed" && j.interviewed)) &&
      `${j.company} ${j.position}`.toLowerCase().includes(query.toLowerCase()),
  );
  const count = (status) => applied.filter((j) => j.status === status).length;

  const pill = (label, on, color, onPress) => (
    <Pressable
      key={label}
      onPress={onPress}
      style={[s.pill, on && { backgroundColor: color, borderColor: color }]}
    >
      <Text style={[s.pillText, on && s.white]}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={s.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#1E1B4B" />
      <View style={s.header}>
        <View style={s.brand}>
          <Image source={require("./assets/icon.png")} style={s.logo} />
          <Text style={s.title}>JobTracker</Text>
        </View>
        <Text style={s.subtitle}>
          {applied.length}{" "}
          {applied.length === 1 ? "application" : "applications"} sent,{" "}
          {upcoming.length} opening soon
        </Text>
        <View style={s.tabs}>
          {[
            ["applied", "Applied"],
            ["soon", SOON],
          ].map(([key, label]) => (
            <Pressable
              key={key}
              style={[s.tab, tab === key && s.tabOn]}
              onPress={() => setTab(key)}
            >
              <Text style={[s.tabText, tab === key && s.tabTextOn]}>
                {label}
              </Text>
            </Pressable>
          ))}
        </View>
        {!soon && applied.length > 0 && (
          <View style={s.bar}>
            {Object.keys(STATUS).map(
              (k) =>
                count(k) > 0 && (
                  <View
                    key={k}
                    style={{
                      flex: count(k),
                      backgroundColor: k === "Applied" ? "#A5B4FC" : STATUS[k],
                    }}
                  />
                ),
            )}
          </View>
        )}
        {!soon && (
          <View style={s.stats}>
            <Pressable
              style={[s.stat, filter === "All" && s.statOn]}
              onPress={() => setFilter("All")}
            >
              <Text style={s.statNumber}>{applied.length}</Text>
              <Text style={s.statLabel}>Total Applied</Text>
            </Pressable>
            <Pressable
              style={[s.stat, filter === "Interviewed" && s.statOn]}
              onPress={() => setFilter("Interviewed")}
            >
              <Text style={s.statNumber}>
                {applied.filter((j) => j.interviewed).length}
              </Text>
              <Text style={s.statLabel}>Interviews</Text>
            </Pressable>
            {Object.keys(STATUS).map((k) => (
              <Pressable
                key={k}
                style={[s.stat, filter === k && s.statOn]}
                onPress={() => setFilter(filter === k ? "All" : k)}
              >
                <Text style={s.statNumber}>{count(k)}</Text>
                <Text style={s.statLabel}>
                  {k === "Applied" ? "Recently Applied" : k}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      <TextInput
        style={[s.input, s.search]}
        placeholder="Search company or position"
        placeholderTextColor="#8B89A6"
        value={query}
        onChangeText={setQuery}
      />
      {(offline || waiting > 0) && (
        <Text style={s.error} onPress={() => sync()}>
          {offline ? "Offline, showing saved data." : "Syncing."}
          {waiting > 0
            ? ` ${waiting} ${waiting === 1 ? "change" : "changes"} waiting to sync.`
            : ""}{" "}
          Tap to retry.
        </Text>
      )}

      <FlatList
        data={shown}
        keyExtractor={(j) => j._id}
        onRefresh={() => sync()}
        refreshing={busy}
        contentContainerStyle={s.list}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          !busy && (
            <Text style={s.empty}>
              {query || (!soon && filter !== "All")
                ? "No matches. Clear the search or filter."
                : soon
                  ? "No upcoming openings. Tap + to add one."
                  : "No applications yet. Tap + to add your first."}
            </Text>
          )
        }
        renderItem={({ item }) => (
          <Pressable
            style={({ pressed }) => [s.card, pressed && s.pressed]}
            onPress={() => setForm({ ...blank(), ...item })}
          >
            <View
              style={[s.avatar, { backgroundColor: colorFor(item.company) }]}
            >
              <Text style={s.letter}>
                {item.company.trim().charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.company} numberOfLines={1}>
                {item.company}
              </Text>
              <Text style={s.position} numberOfLines={1}>
                {item.position}
              </Text>
              <Text style={s.meta} numberOfLines={1}>
                {nice(item.appliedOn)}
                {item.location ? `, ${item.location}` : ""}
              </Text>
              {!soon && <Text style={s.meta}>{ago(item.appliedOn)}</Text>}
            </View>
            <View style={{ alignItems: "flex-end", gap: 8 }}>
              <Text
                style={[
                  s.badge,
                  soon
                    ? s.soonBadge
                    : {
                        color: STATUS[item.status],
                        backgroundColor: TINT[item.status],
                      },
                ]}
                onPress={!soon ? () => setPicking(item) : undefined}
              >
                {soon ? opens(item.appliedOn) : item.status}
                {!soon ? " ▾" : ""}
              </Text>
              {!soon && item.interviewed && item.status !== "Interview" && (
                <Text style={s.meta}>Interviewed</Text>
              )}
              {item.hasImage && (
                <Pressable
                  style={s.view}
                  hitSlop={8}
                  onPress={() => setViewing(item)}
                >
                  <Text style={s.viewText}>Image</Text>
                </Pressable>
              )}
            </View>
          </Pressable>
        )}
      />
      <Pressable
        style={({ pressed }) => [s.fab, pressed && s.pressed]}
        accessibilityLabel={soon ? "Add upcoming opening" : "Add application"}
        onPress={() => setForm({ ...blank(), status: soon ? SOON : "Applied" })}
      >
        <Text style={s.plus}>+</Text>
      </Pressable>

      {viewing && (
        <ImageViewer job={viewing} onClose={() => setViewing(null)} />
      )}

      <Modal
        visible={!!picking}
        transparent
        animationType="fade"
        onRequestClose={() => setPicking(null)}
      >
        <Pressable style={s.shade} onPress={() => setPicking(null)}>
          <Pressable style={s.sheet}>
            <Text style={s.company}>{picking?.company}</Text>
            {[
              "Interview",
              "Missed Interview",
              "Offer",
              "Declined",
              "Rejected",
              "No Response",
            ]
              .filter((k) => k !== picking?.status)
              .map((k) => (
                <Pressable
                  key={k}
                  style={[s.option, { backgroundColor: TINT[k] }]}
                  onPress={() => change(k)}
                >
                  <Text style={[s.pillText, { color: STATUS[k] }]}>{k}</Text>
                </Pressable>
              ))}
            <Text style={s.delete} onPress={() => setPicking(null)}>
              Cancel
            </Text>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={!!form}
        animationType="slide"
        onRequestClose={() => setForm(null)}
      >
        {form && (
          <KeyboardAvoidingView style={s.screen} behavior="padding">
            <View style={[s.header, s.formHeader]}>
              <Text style={s.formTitle}>
                {form._id ? "Edit " : "New "}
                {form.status === SOON ? "opening" : "application"}
              </Text>
              <Text style={s.close} onPress={() => setForm(null)}>
                Cancel
              </Text>
            </View>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={s.formBody}
            >
              {FIELDS.map(([key, label]) => (
                <View key={key}>
                  <Text style={s.label}>
                    {key === "appliedOn" && form.status === SOON
                      ? "Opens on (year-month-day)"
                      : label}
                  </Text>
                  <TextInput
                    style={[s.input, key === "details" && s.multi]}
                    multiline={key === "details"}
                    autoCapitalize={key === "link" ? "none" : "sentences"}
                    value={form[key]}
                    onChangeText={(v) => setForm({ ...form, [key]: v })}
                  />
                </View>
              ))}
              {form.status !== SOON && (
                <Pressable
                  onPress={() =>
                    setForm({ ...form, interviewed: !form.interviewed })
                  }
                >
                  <Text style={s.label}>
                    {form.interviewed ? "☑" : "☐"} I had an interview
                  </Text>
                </Pressable>
              )}
              <Screenshot
                job={form}
                value={form.image}
                onChange={(image) => setForm((f) => ({ ...f, image }))}
              />
              {!!form.link && (
                <Text
                  style={s.open}
                  onPress={() =>
                    Linking.openURL(
                      /^https?:/i.test(form.link)
                        ? form.link
                        : `https://${form.link}`,
                    ).catch(() => Alert.alert("Could not open that link"))
                  }
                >
                  Open job link
                </Text>
              )}
              {form.status === SOON ? (
                <Text
                  style={s.open}
                  onPress={() =>
                    setForm({ ...form, status: "Applied", appliedOn: today() })
                  }
                >
                  I have applied to this
                </Text>
              ) : (
                <>
                  <Text style={s.label}>Status</Text>
                  <View style={s.pills}>
                    {Object.keys(STATUS).map((k) =>
                      pill(k, form.status === k, STATUS[k], () =>
                        setForm({ ...form, status: k }),
                      ),
                    )}
                  </View>
                </>
              )}
              <Pressable
                style={({ pressed }) => [s.button, pressed && s.pressed]}
                onPress={save}
              >
                <Text style={s.buttonText}>Save</Text>
              </Pressable>
              {form._id && (
                <Text style={s.delete} onPress={remove}>
                  Delete
                </Text>
              )}
            </ScrollView>
          </KeyboardAvoidingView>
        )}
      </Modal>
    </View>
  );
}

const INK = "#1E1B4B";
const TOP = (StatusBar.currentHeight || 40) + 14;
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F3F2FA" },
  header: {
    backgroundColor: INK,
    paddingTop: TOP,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  title: { color: "#fff", fontSize: 30, fontWeight: "800" },
  brand: { flexDirection: "row", alignItems: "center", gap: 12 },
  logo: { width: 42, height: 42, borderRadius: 12 },
  subtitle: { color: "#C7C5EA", marginTop: 2 },
  bar: {
    flexDirection: "row",
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
    marginTop: 16,
    gap: 2,
  },
  stats: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 14 },
  stat: {
    flexGrow: 1,
    flexBasis: "22%",
    backgroundColor: "#2E2A66",
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#2E2A66",
  },
  statOn: { borderColor: "#A5B4FC" },
  statNumber: { color: "#fff", fontSize: 22, fontWeight: "800" },
  statLabel: { color: "#C7C5EA", fontSize: 10, textAlign: "center" },
  input: {
    backgroundColor: "#fff",
    color: INK,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E0DEF0",
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  search: { margin: 16, marginBottom: 4 },
  list: { padding: 16, paddingBottom: 110 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    elevation: 2,
  },
  pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  letter: { color: "#fff", fontSize: 22, fontWeight: "800" },
  company: { color: INK, fontSize: 17, fontWeight: "700" },
  position: { color: "#45436B", marginTop: 1 },
  meta: { color: "#77759A", fontSize: 12, marginTop: 3 },
  badge: {
    maxWidth: 108,
    textAlign: "center",
    fontSize: 12,
    fontWeight: "700",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    overflow: "hidden",
  },
  empty: { textAlign: "center", color: "#77759A", marginTop: 48, fontSize: 16 },
  fab: {
    position: "absolute",
    right: 22,
    bottom: 40,
    width: 62,
    height: 62,
    borderRadius: 22,
    backgroundColor: "#4F46E5",
    alignItems: "center",
    justifyContent: "center",
    elevation: 8,
  },
  plus: { color: "#fff", fontSize: 34, lineHeight: 38 },
  formHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  formTitle: { color: "#fff", fontSize: 22, fontWeight: "800" },
  close: { color: "#C7C5EA", fontSize: 16, padding: 6 },
  formBody: { padding: 20, paddingBottom: 48 },
  label: {
    color: "#45436B",
    fontWeight: "600",
    marginTop: 14,
    marginBottom: 6,
  },
  multi: { minHeight: 120, textAlignVertical: "top" },
  open: { color: "#4F46E5", fontWeight: "700", marginTop: 12 },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pill: {
    borderWidth: 1,
    borderColor: "#CFCCE6",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  pillText: { color: INK, fontWeight: "600" },
  white: { color: "#fff" },
  button: {
    backgroundColor: "#4F46E5",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    marginTop: 24,
  },
  buttonText: { color: "#fff", fontWeight: "800", fontSize: 16 },
  delete: { textAlign: "center", color: "#BE123C", padding: 16 },
  tabs: {
    flexDirection: "row",
    backgroundColor: "#2E2A66",
    borderRadius: 14,
    padding: 4,
    marginTop: 14,
  },
  tab: { flex: 1, paddingVertical: 9, borderRadius: 11, alignItems: "center" },
  tabOn: { backgroundColor: "#fff" },
  tabText: { color: "#C7C5EA", fontWeight: "700" },
  tabTextOn: { color: INK },
  soonBadge: { color: "#0E7490", backgroundColor: "#DCF2F7" },
  shade: {
    flex: 1,
    backgroundColor: "#0008",
    justifyContent: "center",
    padding: 24,
  },
  sheet: { backgroundColor: "#fff", borderRadius: 20, padding: 20, gap: 10 },
  option: { padding: 14, borderRadius: 12, alignItems: "center" },
  view: {
    borderWidth: 1,
    borderColor: "#4F46E5",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  viewText: { color: "#4F46E5", fontSize: 12, fontWeight: "700" },
  error: { color: "#BE123C", marginHorizontal: 16, marginTop: 8 },
});
