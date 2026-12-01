import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { APCard } from "@/components/APCard";
import { useApp } from "@/context/AppContext";
import { useColors } from "@/hooks/useColors";

export default function ChangePasswordScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { currentVetId, alterarSenhaMedico } = useApp();
  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [tipoMensagem, setTipoMensagem] = useState<"erro" | "sucesso">("erro");
  const [salvando, setSalvando] = useState(false);

  async function handleAlterarSenha() {
    setMensagem("");
    if (!currentVetId) {
      setMensagem("Sua sessão não foi encontrada. Volte ao menu e entre novamente.");
      setTipoMensagem("erro");
      return;
    }
    if (!senhaAtual || !novaSenha || !confirmarSenha) {
      setMensagem("Preencha os três campos para continuar.");
      setTipoMensagem("erro");
      return;
    }
    if (novaSenha.length < 6) {
      setMensagem("A nova senha deve ter pelo menos 6 caracteres.");
      setTipoMensagem("erro");
      return;
    }
    if (novaSenha !== confirmarSenha) {
      setMensagem("A confirmação não corresponde à nova senha.");
      setTipoMensagem("erro");
      return;
    }
    if (senhaAtual === novaSenha) {
      setMensagem("A nova senha deve ser diferente da senha atual.");
      setTipoMensagem("erro");
      return;
    }

    setSalvando(true);
    try {
      const resultado = await alterarSenhaMedico(senhaAtual, novaSenha);
      if (resultado.status === "ok") {
        setSenhaAtual("");
        setNovaSenha("");
        setConfirmarSenha("");
        setMensagem("Senha alterada com sucesso.");
        setTipoMensagem("sucesso");
      } else if (resultado.status === "senha_atual_incorreta") {
        setMensagem("A senha atual está incorreta. Confira e tente novamente.");
        setTipoMensagem("erro");
      } else {
        setMensagem("Sua sessão não foi encontrada. Volte ao menu e entre novamente.");
        setTipoMensagem("erro");
      }
    } catch {
      setMensagem("Não foi possível salvar a nova senha. Tente novamente.");
      setTipoMensagem("erro");
    } finally {
      setSalvando(false);
    }
  }

  function campoSenha(
    label: string,
    value: string,
    onChangeText: (value: string) => void,
    placeholder: string
  ) {
    return (
      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.foreground }]}>{label}</Text>
        <TextInput
          value={value}
          onChangeText={(text) => {
            setMensagem("");
            onChangeText(text);
          }}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          style={[
            styles.input,
            {
              color: colors.foreground,
              backgroundColor: colors.background,
              borderColor: colors.border,
            },
          ]}
        />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: Math.max(insets.top, 16) + 12, paddingBottom: Math.max(insets.bottom, 20) + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Feather name="arrow-left" size={20} color={colors.primary} />
          <Text style={[styles.backText, { color: colors.primary }]}>Voltar ao menu</Text>
        </Pressable>

        <View style={styles.heading}>
          <View style={[styles.iconWrap, { backgroundColor: colors.primary + "20" }]}>
            <Feather name="lock" size={25} color={colors.primary} />
          </View>
          <Text style={[styles.title, { color: colors.foreground }]}>Alterar senha</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            Atualize a senha utilizada para acessar sua conta de veterinário.
          </Text>
        </View>

        <APCard padding={18} style={styles.card}>
          {campoSenha("Senha atual", senhaAtual, setSenhaAtual, "Digite sua senha atual")}
          {campoSenha("Nova senha", novaSenha, setNovaSenha, "Digite a nova senha")}
          {campoSenha("Confirmar nova senha", confirmarSenha, setConfirmarSenha, "Digite novamente a nova senha")}

          <Text style={[styles.helper, { color: colors.mutedForeground }]}>
            A nova senha deve conter pelo menos 6 caracteres.
          </Text>

          {!!mensagem && (
            <Text
              accessibilityRole="alert"
              style={[
                styles.message,
                { color: tipoMensagem === "sucesso" ? colors.success : colors.danger },
              ]}
            >
              {mensagem}
            </Text>
          )}

          <Pressable
            accessibilityRole="button"
            disabled={salvando}
            onPress={() => void handleAlterarSenha()}
            style={({ pressed }) => [
              styles.submitButton,
              {
                backgroundColor: colors.primary,
                opacity: salvando ? 0.6 : pressed ? 0.82 : 1,
              },
            ]}
          >
            <Text style={styles.submitText}>{salvando ? "Salvando..." : "Salvar nova senha"}</Text>
          </Pressable>
        </APCard>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingHorizontal: 20 },
  backButton: { flexDirection: "row", alignItems: "center", gap: 8, alignSelf: "flex-start", paddingVertical: 8 },
  backText: { fontFamily: "Poppins_500Medium", fontSize: 13 },
  heading: { alignItems: "center", marginTop: 24, marginBottom: 24 },
  iconWrap: { width: 58, height: 58, borderRadius: 18, alignItems: "center", justifyContent: "center", marginBottom: 12 },
  title: { fontFamily: "PlayfairDisplay_700Bold", fontSize: 25, textAlign: "center" },
  subtitle: { fontFamily: "Poppins_400Regular", fontSize: 12, lineHeight: 19, textAlign: "center", marginTop: 6, maxWidth: 320 },
  card: { width: "100%", maxWidth: 520, alignSelf: "center", gap: 15 },
  field: { gap: 7 },
  label: { fontFamily: "Poppins_600SemiBold", fontSize: 12 },
  input: { minHeight: 48, borderWidth: 1, borderRadius: 12, paddingHorizontal: 13, fontFamily: "Poppins_400Regular", fontSize: 13 },
  helper: { fontFamily: "Poppins_400Regular", fontSize: 11, lineHeight: 16, marginTop: -4 },
  message: { fontFamily: "Poppins_500Medium", fontSize: 12, lineHeight: 18 },
  submitButton: { minHeight: 48, borderRadius: 12, alignItems: "center", justifyContent: "center", paddingHorizontal: 16, marginTop: 2 },
  submitText: { color: "#FFFFFF", fontFamily: "Poppins_600SemiBold", fontSize: 13 },
});
