import React from "react";
import { 
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Platform,
  Text,
  View,
  useWindowDimensions
} from "react-native";
import ProCard from "./components/ProCard";

export default function App() {
  const { width } = useWindowDimensions();
  const cardColumns = width >= 980 ? 3 : width >= 680 ? 2 : 1;

  const profiles = [
    {
      name: "Aya",
      image: require("./assets/Aya.jpeg"),
      type: "Passionate",
      likes: 800,
      ambition: ["To be a Physician"],
      hobbies: ["Watching movies"]
    },
    {
      name: "Nana Hemaa",
      image: require("./assets/Nana Hemaa.jpeg"),
      type: "Caring",
      likes: 1000,
      ambition: ["To be a Doctor"],
      hobbies: ["Reading story books", "Watching cartoons"]
    },
    {
      name: "Aunt",
      image: require("./assets/aunt.jpeg"),
      type: "Kind",
      likes: 900,
      ambition: ["To be a Lecturer"],
      hobbies: ["Watching movies"]
    },
    {
      name: "Nancy",
      image: require("./assets/Nancy.jpeg"),
      type: "Friendly",
      likes: 600,
      ambition: ["To be a Geologist"],
      hobbies: ["Listening to music", "Watching movies"]
    },
    {
      name: "Sedem",
      image: require("./assets/Sedem.jpeg"),
      type: "Generous",
      likes: 900,
      ambition: ["To be a Software Engineer"],
      hobbies: ["Playing games", "Listening to music", "Watching football", "Watching movies"]
    },
    {
      name: "Oheneba",
      image: require("./assets/oheneba.jpeg"),
      type: "Optimistic",
      likes: 800,
      ambition: ["To be a Journalist"],
      hobbies: ["Watching cartoons", "Reading story books"]
    },
    {
      name: "Paakow",
      image: require("./assets/paakow.jpeg"),
      type: "Hopeful",
      likes: 500,
      ambition: ["System Administrator"],
      hobbies: ["Playing games", "Watching football"]
    }
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>Meet the community</Text>
          <Text style={styles.title}>Profession Cards</Text>
          <Text style={styles.subtitle}>
            Big dreams, unique personalities, and favorite pastimes.
          </Text>
        </View>

        <View style={[styles.grid, { gap: 16 }]}>
          {profiles.map((profile) => (
            <View
              key={profile.name}
              style={[
                styles.cardColumn,
                { width: `${100 / cardColumns}%` }
              ]}
            >
              <ProCard {...profile} />
            </View>
          ))}
        </View>
      </ScrollView>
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
  grid: {
    flexDirection: "row",
    flexWrap: "wrap"
  },
  cardColumn: {
    paddingHorizontal: 8,
    paddingBottom: 16
  }
});



