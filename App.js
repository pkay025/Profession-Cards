import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions
} from "react-native";
import ProCard from "./components/ProCard";
import ProfileEditor from "./components/ProfileEditor";
import SignInScreen from "./components/SignInScreen";
import { isSupabaseConfigured, supabase } from "./lib/supabase";

export default function App() {
  const { width } = useWindowDimensions();
  const columns = width >= 980 ? 3 : width >= 680 ? 2 : 1;
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [email, setEmail] = useState("");
  const [sendingLink, setSendingLink] = useState(false);
  const [linkSent, setLinkSent] = useState("");
  const [membership, setMembership] = useState(null);
  const [profiles, setProfiles] = useState([]);
  const [wavedAt, setWavedAt] = useState([]);
  const [familyLoading, setFamilyLoading] = useState(false);
  const [familyError, setFamilyError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [editingProfile, setEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [familyName, setFamilyName] = useState("");
  const [memberName, setMemberName] = useState("");
  const [creatingFamily, setCreatingFamily] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return undefined;
    }

    let active = true;
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) {
        setSession(nextSession);
        setAuthLoading(false);
        setAuthError("");
      }
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setAuthError(error.message);
      setSession(data?.session ?? null);
      setAuthLoading(false);
    });

    const exchangeLink = async (url) => {
      if (!url || Platform.OS === "web") return;
      const code = new URL(url).searchParams.get("code");
      if (!code) return;
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) setAuthError(error.message);
    };

    let linkingSubscription;
    if (Platform.OS !== "web") {
      Linking.getInitialURL().then(exchangeLink).catch((error) => setAuthError(error.message));
      linkingSubscription = Linking.addEventListener("url", ({ url }) => {
        exchangeLink(url).catch((error) => setAuthError(error.message));
      });
    }

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
      linkingSubscription?.remove();
    };
  }, []);

  const loadFamily = useCallback(async () => {
    if (!supabase || !session?.user?.id) return;
    setFamilyLoading(true);
    setFamilyError("");

    const { data: member, error: memberError } = await supabase
      .from("family_memberships")
      .select("family_id, role, family_spaces(name)")
      .eq("user_id", session.user.id)
      .maybeSingle();

    if (memberError) {
      setFamilyError(memberError.message);
      setFamilyLoading(false);
      return;
    }

    if (!member) {
      setMembership(null);
      setProfiles([]);
      setWavedAt([]);
      setFamilyLoading(false);
      return;
    }

    const [profilesResult, wavesResult] = await Promise.all([
      supabase
        .from("family_profiles")
        .select("*")
        .eq("family_id", member.family_id)
        .order("display_name"),
      supabase
        .from("family_waves")
        .select("to_user")
        .eq("family_id", member.family_id)
        .eq("from_user", session.user.id)
    ]);

    if (profilesResult.error || wavesResult.error) {
      setFamilyError(profilesResult.error?.message ?? wavesResult.error?.message);
      setFamilyLoading(false);
      return;
    }

    setMembership(member);
    setProfiles(profilesResult.data ?? []);
    setWavedAt((wavesResult.data ?? []).map((wave) => wave.to_user));
    setFamilyLoading(false);
  }, [session?.user?.id]);

  useEffect(() => {
    if (session?.user?.id) loadFamily();
    else {
      setMembership(null);
      setProfiles([]);
      setWavedAt([]);
    }
  }, [session?.user?.id, loadFamily]);

  const sendMagicLink = async () => {
    if (!supabase || !email.trim()) {
      setAuthError("Enter the email address your family administrator invited.");
      return;
    }
    setSendingLink(true);
    setAuthError("");
    setLinkSent("");
    const redirectTo = Platform.OS === "web"
      ? window.location.origin
      : "familynetwork://auth/callback";
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        shouldCreateUser: true,
        emailRedirectTo: redirectTo
      }
    });
    if (error) setAuthError(error.message);
    else setLinkSent("Check your email for a secure sign-in link.");
    setSendingLink(false);
  };

  const createFamily = async () => {
    if (!supabase || !familyName.trim() || !memberName.trim()) {
      setFamilyError("Enter a family name and your name to continue.");
      return;
    }
    setCreatingFamily(true);
    setFamilyError("");
    const { error } = await supabase.rpc("create_family", {
      family_name: familyName.trim(),
      member_name: memberName.trim()
    });
    if (error) setFamilyError(error.message);
    else await loadFamily();
    setCreatingFamily(false);
  };

  const saveProfile = async (values) => {
    if (!supabase || !membership || !session?.user?.id) return;
    setSavingProfile(true);
    setFamilyError("");
    const { error } = await supabase.from("family_profiles").upsert({
      family_id: membership.family_id,
      user_id: session.user.id,
      ...values,
      updated_at: new Date().toISOString()
    }, { onConflict: "family_id,user_id" });
    if (error) setFamilyError(error.message);
    else {
      setEditingProfile(false);
      await loadFamily();
    }
    setSavingProfile(false);
  };

  const toggleWave = async (profile) => {
    if (!supabase || !membership || !session?.user?.id) return;
    setFamilyError("");
    const alreadyWaved = wavedAt.includes(profile.user_id);
    const result = alreadyWaved
      ? await supabase
          .from("family_waves")
          .delete()
          .eq("family_id", membership.family_id)
          .eq("from_user", session.user.id)
          .eq("to_user", profile.user_id)
      : await supabase.from("family_waves").insert({
          family_id: membership.family_id,
          from_user: session.user.id,
          to_user: profile.user_id
        });
    if (result.error) {
      setFamilyError(result.error.message);
      return;
    }
    setWavedAt((current) => alreadyWaved
      ? current.filter((userId) => userId !== profile.user_id)
      : [...current, profile.user_id]);
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const personalityFilters = useMemo(
    () => ["All", ...new Set(profiles.map((profile) => profile.personality).filter(Boolean))],
    [profiles]
  );
  const visibleProfiles = profiles.filter((profile) => {
    const matchesFilter = activeFilter === "All" || profile.personality === activeFilter;
    const searchable = [
      profile.display_name,
      profile.relationship,
      profile.personality,
      profile.ambition,
      ...(profile.hobbies ?? [])
    ].join(" ").toLowerCase();
    return matchesFilter && (!normalizedQuery || searchable.includes(normalizedQuery));
  });
  const ownProfile = profiles.find((profile) => profile.user_id === session?.user?.id) ?? null;

  if (!isSupabaseConfigured) {
    return (
      <StatusScreen
        title="Connect your Supabase project"
        message="Copy .env.example to .env.local, add your Supabase project URL and publishable key, then restart Expo."
      />
    );
  }

  if (authLoading) {
    return <StatusScreen title="Loading your family space..." loading />;
  }

  if (!session) {
    return (
      <SignInScreen
        email={email}
        onEmailChange={setEmail}
        onSendLink={sendMagicLink}
        isSending={sendingLink}
        message={linkSent}
        error={authError}
      />
    );
  }

  if (familyLoading) {
    return <StatusScreen title="Loading your family space..." loading />;
  }

  if (!membership) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.setupPage}>
          <View style={styles.setupCard}>
            <Text style={styles.eyebrow}>Signed in as {session.user.email}</Text>
            <Text style={styles.title}>You’re not in a family space yet</Text>
            <Text style={styles.subtitle}>
              Ask your family administrator to add your invited account, or start a new family space.
            </Text>
            <TextInput
              accessibilityLabel="Family name"
              onChangeText={setFamilyName}
              placeholder="Family name"
              style={styles.setupInput}
              value={familyName}
            />
            <TextInput
              accessibilityLabel="Your name"
              onChangeText={setMemberName}
              placeholder="Your name"
              style={styles.setupInput}
              value={memberName}
            />
            <Pressable
              accessibilityRole="button"
              disabled={creatingFamily}
              onPress={createFamily}
              style={[styles.primaryButton, creatingFamily && styles.disabledButton]}
            >
              <Text style={styles.primaryButtonText}>
                {creatingFamily ? "Creating..." : "Create a family space"}
              </Text>
            </Pressable>
            {familyError ? <Text accessibilityRole="alert" style={styles.errorText}>{familyError}</Text> : null}
            <Pressable onPress={() => supabase.auth.signOut()} style={styles.signOutButton}>
              <Text style={styles.signOutText}>Sign out</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <Text style={styles.eyebrow}>{membership.family_spaces?.name ?? "Family Network"}</Text>
            <Text style={styles.title}>Discover your people</Text>
            <Text style={styles.subtitle}>Find family members, learn what inspires them, and stay connected.</Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable accessibilityRole="button" onPress={() => setEditingProfile(true)} style={styles.profileButton}>
              <Text style={styles.profileButtonText}>{ownProfile ? "Edit profile" : "Create profile"}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => supabase.auth.signOut()} style={styles.signOutButton}>
              <Text style={styles.signOutText}>Sign out</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <TextInput
            accessibilityLabel="Search family profiles"
            onChangeText={setSearchQuery}
            placeholder="Search names, ambitions, or hobbies"
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
            value={searchQuery}
          />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {personalityFilters.map((filter) => {
            const isActive = activeFilter === filter;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                key={filter}
                onPress={() => setActiveFilter(filter)}
                style={[styles.filterChip, isActive && styles.activeFilterChip]}
              >
                <Text style={[styles.filterText, isActive && styles.activeFilterText]}>{filter}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
        <View style={styles.resultsHeader}>
          <Text style={styles.resultsText}>
            {visibleProfiles.length} {visibleProfiles.length === 1 ? "family member" : "family members"}
          </Text>
        </View>

        {familyError ? <Text accessibilityRole="alert" style={styles.errorBanner}>{familyError}</Text> : null}

        <View style={styles.grid}>
          {visibleProfiles.map((profile) => (
            <View key={profile.user_id} style={[styles.cardColumn, { width: `${100 / columns}%` }]}>
              <ProCard
                name={profile.display_name}
                image={profile.photo_url ? { uri: profile.photo_url } : null}
                type={profile.personality || "Family member"}
                ambition={profile.ambition ? [profile.ambition] : []}
                hobbies={profile.hobbies ?? []}
                relationship={profile.relationship}
                hasWaved={wavedAt.includes(profile.user_id)}
                canWave={profile.user_id !== session.user.id}
                onView={() => setSelectedProfile(profile)}
                onWave={() => toggleWave(profile)}
              />
            </View>
          ))}
        </View>

        {visibleProfiles.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No family members found</Text>
            <Text style={styles.emptyText}>
              {profiles.length === 0 ? "Create your profile to get started." : "Try another search or personality."}
            </Text>
          </View>
        )}
      </ScrollView>

      <Modal visible={Boolean(selectedProfile)} transparent animationType="fade" onRequestClose={() => setSelectedProfile(null)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setSelectedProfile(null)}>
          {selectedProfile ? (
            <Pressable style={styles.modalCard} onPress={(event) => event?.stopPropagation?.()}>
              <Text style={styles.modalEyebrow}>{selectedProfile.relationship || "Family member"}</Text>
              <Text style={styles.modalName}>{selectedProfile.display_name}</Text>
              <Text style={styles.modalDetail}>
                {selectedProfile.personality} {selectedProfile.ambition ? `• ${selectedProfile.ambition}` : ""}
              </Text>
              <Text style={styles.modalHobbies}>Hobbies: {(selectedProfile.hobbies ?? []).join(", ") || "Not added yet"}</Text>
              {selectedProfile.user_id !== session.user.id && (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => toggleWave(selectedProfile)}
                  style={[styles.modalWaveButton, wavedAt.includes(selectedProfile.user_id) && styles.modalWavedButton]}
                >
                  <Text style={[styles.modalWaveText, wavedAt.includes(selectedProfile.user_id) && styles.modalWavedText]}>
                    {wavedAt.includes(selectedProfile.user_id) ? "Wave sent" : "Wave hello"}
                  </Text>
                </Pressable>
              )}
              <Pressable onPress={() => setSelectedProfile(null)} style={styles.closeButton}>
                <Text style={styles.closeButtonText}>Close</Text>
              </Pressable>
            </Pressable>
          ) : null}
        </Pressable>
      </Modal>

      <Modal visible={editingProfile} transparent animationType="slide" onRequestClose={() => setEditingProfile(false)}>
        <ProfileEditor
          profile={ownProfile}
          onSave={saveProfile}
          onClose={() => setEditingProfile(false)}
          saving={savingProfile}
        />
      </Modal>
    </SafeAreaView>
  );
}

function StatusScreen({ title, message, loading = false }) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.statusPage}>
        {loading ? <ActivityIndicator color="#2563EB" size="large" /> : null}
        <Text style={styles.statusTitle}>{title}</Text>
        {message ? <Text style={styles.statusMessage}>{message}</Text> : null}
      </View>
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    paddingHorizontal: 8,
    paddingTop: 28,
    paddingBottom: 20,
    gap: 16
  },
  headerCopy: {
    flex: 1,
    minWidth: 240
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
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -0.8
  },
  subtitle: {
    color: "#64748B",
    fontSize: 16,
    lineHeight: 24,
    marginTop: 6
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  profileButton: {
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#2563EB",
    paddingHorizontal: 14
  },
  profileButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800"
  },
  signOutButton: {
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10
  },
  signOutText: {
    color: "#64748B",
    fontSize: 14,
    fontWeight: "700"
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
  modalWaveButton: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: "#2563EB",
    marginTop: 20
  },
  modalWavedButton: {
    backgroundColor: "#DCFCE7"
  },
  modalWaveText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800"
  },
  modalWavedText: {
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
  },
  setupPage: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20
  },
  setupCard: {
    width: "100%",
    maxWidth: 480,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    padding: 24
  },
  setupInput: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: "#DDE6F2",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    color: "#172033",
    fontSize: 16,
    paddingHorizontal: 14,
    marginTop: 12
  },
  primaryButton: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: "#2563EB",
    marginTop: 16
  },
  disabledButton: {
    opacity: 0.6
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800"
  },
  errorText: {
    color: "#B91C1C",
    fontSize: 14,
    lineHeight: 20,
    marginTop: 12
  },
  errorBanner: {
    borderRadius: 10,
    backgroundColor: "#FEF2F2",
    color: "#B91C1C",
    padding: 12,
    marginHorizontal: 8,
    marginBottom: 12
  },
  statusPage: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24
  },
  statusTitle: {
    color: "#172033",
    fontSize: 22,
    fontWeight: "800",
    marginTop: 14,
    textAlign: "center"
  },
  statusMessage: {
    color: "#64748B",
    fontSize: 15,
    lineHeight: 23,
    marginTop: 8,
    maxWidth: 480,
    textAlign: "center"
  }
});
