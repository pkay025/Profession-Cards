import React from "react";
import { 
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Platform,
  Text,
  View,
  TextInput,
  Pressable,
  Modal,
  useWindowDimensions
} from "react-native";
import ProCard from "./components/ProCard";

export default function App() {
  const { width } = useWindowDimensions();
  const cardColumns = width >= 980 ? 3 : width >= 680 ? 2 : 1;
  const [searchQuery, setSearchQuery] = React.useState("");
  const [activeFilter, setActiveFilter] = React.useState("All");
  const [selectedProfile, setSelectedProfile] = React.useState(null);
  const [wavedAt, setWavedAt] = React.useState([]);

  const profiles = [
    {
      name: "Aya",
      image: require("./assets/Aya.jpeg"),
      type: "Passionate",
      likes: 800,
      ambition: ["To be a Physician"],
      hobbies: ["Watching movies"],
      relationship: "Family member"
    },
    {
      name: "Nana Hemaa",
      image: require("./assets/Nana Hemaa.jpeg"),
      type: "Caring",
      likes: 1000,
      ambition: ["To be a Doctor"],
      hobbies: ["Reading story books", "Watching cartoons"],
      relationship: "Family member"
    },
    {
      name: "Aunt",
      image: require("./assets/aunt.jpeg"),
      type: "Kind",
      likes: 900,
      ambition: ["To be a Lecturer"],
      hobbies: ["Watching movies"],
      relationship: "Family member"
    },
    {
      name: "Nancy",
      image: require("./assets/Nancy.jpeg"),
      type: "Friendly",
      likes: 600,
      ambition: ["To be a Geologist"],
      hobbies: ["Listening to music", "Watching movies"],
      relationship: "Family member"
    },
    {
      name: "Sedem",
      image: require("./assets/Sedem.jpeg"),
      type: "Generous",
      likes: 900,
      ambition: ["To be a Software Engineer"],
      hobbies: ["Playing games", "Listening to music", "Watching football", "Watching movies"],
      relationship: "Family member"
    },
    {
      name: "Oheneba",
      image: require("./assets/oheneba.jpeg"),
      type: "Optimistic",
      likes: 800,
      ambition: ["To be a Journalist"],
      hobbies: ["Watching cartoons", "Reading story books"],
      relationship: "Family member"
    },
    {
      name: "Paakow",
      image: require("./assets/paakow.jpeg"),
      type: "Hopeful",
      likes: 500,
      ambition: ["System Administrator"],
      hobbies: ["Playing games", "Watching football"],
      relationship: "Family member"
    }
  ];

  const personalityFilters = [
    "All",
    "Caring",
    "Friendly",
    "Optimistic",
    "Passionate",
    "Generous",
    "Kind",
    "Hopeful"
  ];

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleProfiles = profiles.filter((profile) => {
    const matchesFilter =
      activeFilter === "All" ||
      profile.type.toLowerCase() === activeFilter.toLowerCase();
    const searchableText = [
      profile.name,
      profile.type,
      profile.relationship,
      ...profile.ambition,
      ...profile.hobbies
    ].join(" ").toLowerCase();

    return matchesFilter &&
      (!normalizedQuery || searchableText.includes(normalizedQuery));
  });

  const toggleWave = (profileName) => {
    setWavedAt((current) =>
      current.includes(profileName)
        ? current.filter((name) => name !== profileName)
        : [...current, profileName]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>Our family network</Text>
          <Text style={styles.title}>Discover your people</Text>
          <Text style={styles.subtitle}>
            Find family members, learn what inspires them, and start a connection.
          </Text>
        </View>

        <View style={styles.searchContainer}>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search names, ambitions, or hobbies"
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
            autoCapitalize="none"
            returnKeyType="search"
          />
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {personalityFilters.map((filter) => {
            const isActive = activeFilter === filter;
            return (
              <Pressable
                key={filter}
                onPress={() => setActiveFilter(filter)}
                style={[styles.filterChip, isActive && styles.activeFilterChip]}
              >
                <Text style={[styles.filterText, isActive && styles.activeFilterText]}>
                  {filter}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.resultsHeader}>
          <Text style={styles.resultsText}>
            {visibleProfiles.length} {visibleProfiles.length === 1 ? "family member" : "family members"}
          </Text>
        </View>

        <View style={[styles.grid, { gap: 16 }]}>
          {visibleProfiles.map((profile) => (
            <View
              key={profile.name}
              style={[
                styles.cardColumn,
                { width: `${100 / cardColumns}%` }
              ]}
            >
              <ProCard
                {...profile}
                hasWaved={wavedAt.includes(profile.name)}
                onView={() => setSelectedProfile(profile)}
                onWave={() => toggleWave(profile.name)}
              />
            </View>
          ))}
        </View>

        {visibleProfiles.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No family members found</Text>
            <Text style={styles.emptyText}>Try another name, hobby, or personality.</Text>
          </View>
        )}
      </ScrollView>

      <Modal
        visible={selectedProfile !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedProfile(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setSelectedProfile(null)}
        >
          {selectedProfile && (
            <Pressable
              style={styles.modalCard}
              onPress={(event) => event?.stopPropagation?.()}
            >
              <Text style={styles.modalEyebrow}>{selectedProfile.relationship}</Text>
              <Text style={styles.modalName}>{selectedProfile.name}</Text>
              <Text style={styles.modalDetail}>
                {selectedProfile.type} • {selectedProfile.ambition.join(", ")}
              </Text>
              <Text style={styles.modalHobbies}>
                Hobbies: {selectedProfile.hobbies.join(", ")}
              </Text>
              <Pressable
                style={[
                  styles.waveButton,
                  wavedAt.includes(selectedProfile.name) && styles.wavedButton
                ]}
                onPress={() => toggleWave(selectedProfile.name)}
              >
                <Text
                  style={[
                    styles.waveButtonText,
                    wavedAt.includes(selectedProfile.name) && styles.wavedModalButtonText
                  ]}
                >
                  {wavedAt.includes(selectedProfile.name) ? "Wave sent" : "Wave hello"}
                </Text>
              </Pressable>
              <Pressable
                style={styles.closeButton}
                onPress={() => setSelectedProfile(null)}
              >
                <Text style={styles.closeButtonText}>Close</Text>
              </Pressable>
            </Pressable>
          )}
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7FB",
    paddingTop: Platform.OS === "android" ? 25 : 0
  },
  scrollContent: {
    width: "100%",
    maxWidth: 1240,
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingBottom: 32
  },
  header: {
    paddingHorizontal: 8,
    paddingTop: 28,
    paddingBottom: 20
  },
  eyebrow: {
    color: "#64748B",
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginBottom: 6,
    textTransform: "uppercase"
  },
  title: {
    color: "#172033",
    fontSize: 36,
    fontWeight: "800",
    letterSpacing: -0.8
  },
  subtitle: {
    color: "#64748B",
    fontSize: 16,
    lineHeight: 24,
    marginTop: 6
  },
  searchContainer: {
    paddingHorizontal: 8,
    marginBottom: 12
  },
  searchInput: {
    width: "100%",
    minHeight: 50,
    borderWidth: 1,
    borderColor: "#DDE6F2",
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    color: "#172033",
    fontSize: 16,
    paddingHorizontal: 16
  },
  filters: {
    paddingHorizontal: 8,
    paddingBottom: 10
  },
  filterChip: {
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#DDE6F2",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    marginRight: 8
  },
  activeFilterChip: {
    borderColor: "#2563EB",
    backgroundColor: "#2563EB"
  },
  filterText: {
    color: "#64748B",
    fontSize: 14,
    fontWeight: "700"
  },
  activeFilterText: {
    color: "#FFFFFF"
  },
  resultsHeader: {
    paddingHorizontal: 8,
    paddingTop: 4,
    paddingBottom: 12
  },
  resultsText: {
    color: "#64748B",
    fontSize: 14,
    fontWeight: "700"
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap"
  },
  cardColumn: {
    paddingHorizontal: 8,
    paddingBottom: 16
  },
  emptyState: {
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
    marginHorizontal: 8,
    padding: 32
  },
  emptyTitle: {
    color: "#172033",
    fontSize: 18,
    fontWeight: "800"
  },
  emptyText: {
    color: "#64748B",
    fontSize: 14,
    marginTop: 6,
    textAlign: "center"
  },
  modalBackdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    padding: 20
  },
  modalCard: {
    width: "100%",
    maxWidth: 480,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    padding: 24
  },
  modalEyebrow: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.8,
    textTransform: "uppercase"
  },
  modalName: {
    color: "#172033",
    fontSize: 30,
    fontWeight: "800",
    marginTop: 4
  },
  modalDetail: {
    color: "#334155",
    fontSize: 16,
    lineHeight: 24,
    marginTop: 14
  },
  modalHobbies: {
    color: "#64748B",
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8
  },
  waveButton: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: "#2563EB",
    marginTop: 20
  },
  wavedButton: {
    backgroundColor: "#DCFCE7"
  },
  waveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800"
  },
  wavedModalButtonText: {
    color: "#166534"
  },
  closeButton: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 44,
    marginTop: 8
  },
  closeButtonText: {
    color: "#64748B",
    fontSize: 15,
    fontWeight: "800"
  }
});



