import COLORS from "@/src/theme/colors";
import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import BASE_URL from "@/src/config/Api";

import {
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

/* ---------- STATUS COLORS ---------- */
const STATUS_COLORS = {
  Pending: COLORS.WARNING,
  "In Progress": COLORS.INFO,
  Completed: COLORS.SUCCESS,
};

export default function OwnerIssues() {
  const [search, setSearch] = useState("");
  const [issues, setIssues] = useState([]);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [ownerComment, setOwnerComment] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const fetchOwnerIssues = async () => {
    try {
      const ownerEmail = await AsyncStorage.getItem("ownerEmail");
      const response = await fetch(
        `${BASE_URL}/api/owner-issues/${encodeURIComponent(ownerEmail)}/`
      );
      const data = await response.json();
      setIssues(data);
    } catch (error) {
      console.log("Owner Fetch Error:", error);
    }
  };

  useEffect(() => {
    fetchOwnerIssues();
  }, []);

  /* ---------- FILTER ---------- */
  const filteredIssues = issues.filter((item) => {
    const matchesSearch = (item.title || "")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      activeFilter === "All" || item.status === activeFilter;

    return matchesSearch && matchesStatus;
  });

  const openDetails = (item) => {
    setSelectedIssue(item);
    setOwnerComment(item.owner_comment || "");
    setModalVisible(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* PAGE TITLE */}
      <Text style={styles.pageTitle}>Issues & Complaints</Text>

      {/* FILTER BUTTONS */}
      <View style={styles.summaryRow}>
        {["All", "Pending", "In Progress", "Completed"].map((status) => {
          const isActive = activeFilter === status;
          const color =
            status === "All" ? COLORS.PRIMARY : STATUS_COLORS[status];

          return (
            <TouchableOpacity
              key={status}
              style={{ flex: 1 }}
              onPress={() => setActiveFilter(status)}
            >
              <View
                style={[
                  styles.summaryCard,
                  {
                    backgroundColor: isActive
                      ? `${color}50`
                      : `${color}20`,
                    borderColor: color,
                    borderWidth: isActive ? 1.5 : 0,
                  },
                ]}
              >
                <Text style={[styles.summaryLabel, { color }]}>
                  {status}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* SEARCH */}
      <TextInput
        placeholder="Search issues..."
        style={styles.search}
        value={search}
        onChangeText={setSearch}
      />

      {/* ISSUE LIST */}
      <FlatList
        data={filteredIssues}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => openDetails(item)}>
            <View style={styles.card}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.sub}>
                {item.tenant_name} • {item.tenant_email}
              </Text>

              <View style={styles.rowBetween}>
                <StatusBadge status={item.status} />
                <Text style={styles.date}>
                  {new Date(item.date).toLocaleDateString()}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />

      {/* ISSUE DETAILS MODAL */}
      <Modal visible={modalVisible} animationType="slide">
        {selectedIssue && (
          <ScrollView style={styles.modal}>
            <Text style={styles.modalTitle}>{selectedIssue.title}</Text>

            <View style={styles.detailCard}>
              <Detail label="Tenant" value={selectedIssue.tenant_name} />
              <Detail label="Email" value={selectedIssue.tenant_email} />
              <Detail label="Phone" value={selectedIssue.tenant_phone} />
              <Detail
                label="Date"
                value={new Date(selectedIssue.date).toLocaleString()}
              />
              <Detail label="Severity" value={selectedIssue.severity} />
              <Detail label="Status" value={selectedIssue.status} />
            </View>

            <View style={styles.descCard}>
              <Text style={styles.descTitle}>Description</Text>
              <Text style={styles.descText}>
                {selectedIssue.description}
              </Text>
            </View>

            <View style={styles.detailCard}>
              <Text style={styles.updateTitle}>Owner Comment</Text>
              <TextInput
                placeholder="Write a comment..."
                multiline
                value={ownerComment}
                onChangeText={setOwnerComment}
                style={styles.commentInput}
              />
            </View>

            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.updateBtnText}>Close</Text>
            </TouchableOpacity>
          </ScrollView>
        )}
      </Modal>
    </SafeAreaView>
  );
}

/* ---------- COMPONENTS ---------- */

const StatusBadge = ({ status }) => {
  const color = STATUS_COLORS[status];
  return (
    <View
      style={[
        styles.statusBadge,
        { backgroundColor: `${color}20`, borderColor: color },
      ]}
    >
      <Text style={[styles.badgeText, { color }]}>{status}</Text>
    </View>
  );
};

const Detail = ({ label, value }) => (
  <View style={styles.detailRow}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{value}</Text>
  </View>
);

/* ---------- STYLES ---------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    padding: 16,
  },

  pageTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 16,
  },

  summaryRow: {
    flexDirection: "row",
    marginBottom: 16,
  },

  summaryCard: {
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
    marginHorizontal: 4,
  },

  summaryLabel: {
    fontSize: 14,
    fontWeight: "700",
  },

  search: {
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  card: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },

  sub: {
    fontSize: 13,
    color: "#6B7280",
    marginVertical: 6,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  date: {
    fontSize: 12,
    color: "#9CA3AF",
  },

  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
  },

  badgeText: {
    fontSize: 11,
    fontWeight: "600",
  },

  modal: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    padding: 20,
  },

  modalTitle: {
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 18,
  },

  detailCard: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  label: {
    fontSize: 13,
    color: "#6B7280",
  },

  value: {
    fontSize: 14,
    fontWeight: "600",
  },

  descCard: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  descTitle: {
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 8,
  },

  descText: {
    fontSize: 14,
    color: "#6B7280",
  },

  commentInput: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    minHeight: 90,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },

  closeBtn: {
    backgroundColor: "#7C3AED",
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    marginTop: 10,
  },

  updateBtnText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});