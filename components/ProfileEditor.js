import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

export default function ProfileEditor({ profile, onSave, onClose, saving }) {
  const [displayName, setDisplayName] = useState(profile?.display_name ?? "");
  const [relationship, setRelationship] = useState(profile?.relationship ?? "");
  const [personality, setPersonality] = useState(profile?.personality ?? "");
  const [ambition, setAmbition] = useState(profile?.ambition ?? "");
  const [hobbies, setHobbies] = useState((profile?.hobbies ?? []).join(", "));

  useEffect(() => {
    setDisplayName(profile?.display_name ?? "");
    setRelationship(profile?.relationship ?? "");
    setPersonality(profile?.personality ?? "");
    setAmbition(profile?.ambition ?? "");
    setHobbies((profile?.hobbies ?? []).join(", "));
  }, [profile]);

  const submit = () => {
    onSave({
      display_name: displayName.trim(),
      relationship: relationship.trim(),
      personality: personality.trim(),
      ambition: ambition.trim(),
      hobbies: hobbies.split(",").map((item) => item.trim()).filter(Boolean)
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.backdrop} keyboardShouldPersistTaps="handled">
      <View style={styles.card}>
        <Text style={styles.title}>Your family profile</Text>
        <Text style={styles.description}>Share what you are comfortable sharing with your family.</Text>
        <Text style={styles.label}>Name</Text>
        <TextInput autoCapitalize="words" onChangeText={setDisplayName} style={styles.input} value={displayName} />
        <Text style={styles.label}>How are you related?</Text>
        <TextInput onChangeText={setRelationship} placeholder="e.g. Cousin" style={styles.input} value={relationship} />
        <Text style={styles.label}>Personality</Text>
        <TextInput onChangeText={setPersonality} placeholder="e.g. Caring" style={styles.input} value={personality} />
        <Text style={styles.label}>Ambition</Text>
        <TextInput onChangeText={setAmbition} placeholder="What are you working toward?" style={styles.input} value={ambition} />
        <Text style={styles.label}>Hobbies</Text>
        <TextInput onChangeText={setHobbies} placeholder="Separate hobbies with commas" style={styles.input} value={hobbies} />
        <Pressable accessibilityRole="button" disabled={saving || !displayName.trim()} onPress={submit} style={[styles.saveButton, (saving || !displayName.trim()) && styles.disabledButton]}>
          <Text style={styles.saveText}>{saving ? "Saving..." : "Save profile"}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onClose} style={styles.cancelButton}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flexGrow: 1,
    justifyContent: "center",
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    padding: 20
  },
  card: {
    width: "100%",
    maxWidth: 500,
    alignSelf: "center",
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    padding: 24
  },
  title: {
    color: "#172033",
    fontSize: 24,
    fontWeight: "800"
  },
  description: {
    color: "#64748B",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6,
    marginBottom: 12
  },
  label: {
    color: "#475569",
    fontSize: 13,
    fontWeight: "700",
    marginTop: 10,
    marginBottom: 5
  },
  input: {
    minHeight: 44,
    borderColor: "#DDE6F2",
    borderRadius: 10,
    borderWidth: 1,
    color: "#172033",
    fontSize: 15,
    paddingHorizontal: 12
  },
  saveButton: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: "#2563EB",
    marginTop: 18
  },
  disabledButton: {
    opacity: 0.55
  },
  saveText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800"
  },
  cancelButton: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 42,
    marginTop: 4
  },
  cancelText: {
    color: "#64748B",
    fontSize: 15,
    fontWeight: "700"
  }
});
