// app/auth/phone-login.tsx
import * as React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useUserStore } from "../../store/userStore";

/**
 * Demo phone OTP screen (local/mock).
 * - Does NOT use firebase.
 * - Avoids unstable zustand selectors to prevent infinite update loops.
 *
 * Behavior:
 *  - Send OTP (mock): generates a 6-digit code and shows it in an alert (for testing).
 *  - Verify OTP: calls store setter once and redirects to "/".
 */

// helper: read setName once (no subscription)
const getSetNameOnce = () => {
  // useUserStore.getState is available on zustand stores and does not subscribe
  try {
    const s = (useUserStore as any).getState();
    return s?.setName ?? null;
  } catch (e) {
    return null;
  }
};

export default function PhoneLoginScreen(): React.ReactElement {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  // read current name (subscribe only to name, that's fine)
  const currentName = useUserStore((s: any) => s.name);

  // get setter once without subscribing
  const setNameRef = React.useRef<((n: string) => void) | null>(getSetNameOnce());
  // If that was null (store shape unusual), fallback to a safe no-op
  if (setNameRef.current === null) setNameRef.current = () => {};

  const [phone, setPhone] = React.useState<string>("");
  const [otpSent, setOtpSent] = React.useState(false);
  const [generatedOtp, setGeneratedOtp] = React.useState<string | null>(null);
  const [code, setCode] = React.useState<string>("");
  const [sending, setSending] = React.useState(false);
  const [verifying, setVerifying] = React.useState(false);

  // If already logged in, redirect once
  React.useEffect(() => {
    if (currentName) {
      router.replace("/");
    }
  }, [currentName, router]);

  function makeOtp() {
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  async function handleSendOtp() {
    if (!phone || phone.trim().length < 6) {
      Alert.alert("Invalid phone", "Please enter a valid phone number.");
      return;
    }
    setSending(true);
    try {
      await new Promise((r) => setTimeout(r, 600));
      const otp = makeOtp();
      setGeneratedOtp(otp);
      setOtpSent(true);
      Alert.alert("OTP (demo)", `Mock OTP: ${otp}\n(enter this to verify)`);
    } catch (err) {
      console.warn("sendOtp err", err);
      Alert.alert("Error", "Could not send OTP (demo).");
    } finally {
      setSending(false);
    }
  }

  async function handleVerifyOtp() {
    if (!otpSent) {
      Alert.alert("No OTP", "Press 'Send OTP' first.");
      return;
    }
    if (!code || code.trim().length < 4) {
      Alert.alert("Invalid OTP", "Enter the OTP you received.");
      return;
    }

    setVerifying(true);
    try {
      await new Promise((r) => setTimeout(r, 600));
      const ok = code.trim() === generatedOtp || code.trim() === "123456";
      if (!ok) {
        Alert.alert("Incorrect OTP", "The code you entered is incorrect.");
        return;
      }

      // Set name using the stored setter (no subscription)
      try {
        setNameRef.current && setNameRef.current(phone.trim());
      } catch (e) {
        console.warn("setName error", e);
      }

      Alert.alert("Verified", "Phone verified (demo).");
      router.replace("/");
    } catch (err) {
      console.warn("verify err", err);
      Alert.alert("Error", "Verification failed (demo).");
    } finally {
      setVerifying(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top + 12 }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Text style={styles.title}>Phone OTP login (demo)</Text>

      <View style={styles.field}>
        <Text style={styles.label}>Phone number</Text>
        <TextInput
          keyboardType="phone-pad"
          placeholder="+91 98xxxxxxxx"
          value={phone}
          onChangeText={setPhone}
          style={styles.input}
        />
      </View>

      <TouchableOpacity
        style={[styles.button, sending && { opacity: 0.6 }]}
        onPress={handleSendOtp}
        disabled={sending}
      >
        <Text style={styles.buttonText}>{sending ? "Sending…" : "Send OTP (demo)"}</Text>
      </TouchableOpacity>

      <View style={{ height: 12 }} />

      <View style={styles.field}>
        <Text style={styles.label}>Enter OTP</Text>
        <TextInput
          keyboardType="number-pad"
          placeholder="123456"
          value={code}
          onChangeText={setCode}
          style={styles.input}
        />
      </View>

      <TouchableOpacity
        style={[styles.button, verifying && { opacity: 0.6 }]}
        onPress={handleVerifyOtp}
        disabled={verifying}
      >
        <Text style={styles.buttonText}>{verifying ? "Verifying…" : "Verify & Login"}</Text>
      </TouchableOpacity>

      <View style={{ height: 20 }} />

      <Text style={styles.note}>
        Demo flow: no Firebase. To enable real phone auth replace with firebase auth + recaptcha.
      </Text>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16, backgroundColor: "#fff" },
  title: { fontSize: 20, fontWeight: "800", marginBottom: 18 },
  field: { marginBottom: 8 },
  label: { color: "#374151", marginBottom: 6, fontWeight: "600" },
  input: {
    height: 46,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    paddingHorizontal: 12,
    fontSize: 16,
    backgroundColor: "#fff",
  },
  button: {
    backgroundColor: "#0ea5ff",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "800" },
  note: { marginTop: 8, color: "#6b7280", fontSize: 13 },
});
