import React from "react";
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

export default function SignInScreen({
  email,
  onEmailChange,
  onSendLink,
  isSending,
  message,
  error
}) {
  return (
    <View style={styles.page}>
      <View style={styles.card}>
        <Text style={styles.eyebrow}>Family Network</Text>
        <Text style={styles.title}>A closer family circle</Text>
        <Text style={styles.description}>
          Sign in with your email. To join an existing family, ask a family administrator to add you.
        </Text>
        <TextInput
          accessibilityLabel="Email address"
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          onChangeText={onEmailChange}
          placeholder="you@example.com"
          placeholderTextColor="#94A3B8"
          returnKeyType="send"
          style={styles.input}
          value={email}
          onSubmitEditing={onSendLink}
        />
        <Pressable
          accessibilityRole="button"
          disabled={isSending}
          onPress={onSendLink}
          style={[styles.button, isSending && styles.disabledButton]}
        >
          <Text style={styles.buttonText}>
            {isSending ? "Sending link..." : "Email me a sign-in link"}
          </Text>
        </Pressable>
        {message ? <Text style={styles.message}>{message}</Text> : null}
        {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
        <Text style={styles.privacyNote}>
          Family profiles are visible only to members of your family space.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F4F7FB",
    padding: 20
  },
  card: {
    width: "100%",
    maxWidth: 460,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    padding: 28,
    ...Platform.select({
      ios: {
        shadowColor: "#64748B",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 14
      },
      android: { elevation: 4 },
      web: { boxShadow: "0 10px 30px rgba(100, 116, 139, 0.16)" }
    })
  },
  eyebrow: {
    color: "#2563EB",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 1,
    textTransform: "uppercase"
  },
  title: {
    color: "#172033",
    fontSize: 30,
    fontWeight: "800",
    marginTop: 10
  },
  description: {
    color: "#64748B",
    fontSize: 16,
    lineHeight: 24,
    marginTop: 8,
    marginBottom: 20
  },
  input: {
    minHeight: 50,
    borderColor: "#DDE6F2",
    borderRadius: 12,
    borderWidth: 1,
    color: "#172033",
    fontSize: 16,
    paddingHorizontal: 14
  },
  button: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
    borderRadius: 12,
    backgroundColor: "#2563EB",
    marginTop: 12
  },
  disabledButton: {
    opacity: 0.6
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800"
  },
  message: {
    color: "#166534",
    fontSize: 14,
    lineHeight: 20,
    marginTop: 12
  },
  error: {
    color: "#B91C1C",
    fontSize: 14,
    lineHeight: 20,
    marginTop: 12
  },
  privacyNote: {
    color: "#94A3B8",
    fontSize: 13,
    lineHeight: 19,
    marginTop: 20
  }
});
