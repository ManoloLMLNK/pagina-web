import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import Button from "../components/Button";
import { useAuth } from "../context/AuthContext";
import { getContacts, getConversation, sendMessage } from "../utils/messages";
import { stackHeader } from "../lib/headerOptions";
import { colors, fonts, radius } from "../theme/theme";
import { formatDateTime } from "../utils/dates";

const MAX = 500;

//mensajeria interna entre compradores y vendedores

export default function Mensajes() {

    const { currentUser, users } = useAuth();

    const router = useRouter();

    const params = useLocalSearchParams();

    const con = params.con ? String(params.con) : "";

    //de q producto o pedido se habla

    const topicFromParams = params.temaId
        
        ? { type: params.tipoTema === "pedido" ? "order" : "item", id: String(params.temaId), name: String(params.tema ?? "") }
        
        : null;

    
    const [selected, setSelected] = useState(con);

    const [text, setText] = useState("");

    const [topic, setTopic] = useState(topicFromParams);

    const [, setTick] = useState(0);

    const [error, setError] = useState("");

    const scroll = useRef(null);

    useEffect(() => { if (con) setSelected(con); }, [con]);

    useEffect(() => { setTopic(topicFromParams); }, [params.temaId, params.tipoTema]); // eslint-disable-line react-hooks/exhaustive-deps

    if (!currentUser) {

        return (

            <View style={styles.center}>
            
                <Stack.Screen options={stackHeader} />
            
                <Text style={styles.muted}>Inicia sesión para ver tus mensajes.</Text>
            
                <Button title="Iniciar sesión" onPress={() => router.push("/login")} style={{ marginTop: 12 }} />
            
            </View>
        
        );
    
    }

    const nameOf = (rut) => users.find((u) => u.rut === rut)?.fullName ?? rut;
    
    const contacts = [...new Set([...(selected ? [selected] : []), ...getContacts(currentUser.rut)])].filter((r) => r !== currentUser.rut);
    
    const conversation = selected ? getConversation(currentUser.rut, selected) : [];
    
    //el tema q se muestra arriba el elegido o si no hay el del ultimo mensaje q tenga uno
    
    const lastTopic = [...conversation].reverse().find((m) => m.topic)?.topic ?? null;
    
    const shownTopic = topic ?? lastTopic;
    
    const topicKey = (t) => (t ? `${t.type}-${t.id}` : "");
    
    const openTopic = (t) => router.push(t.type === "order" ? "/pedidos" : `/item/${t.id}`);

    const send = () => {
    
        if (!sendMessage(currentUser.rut, selected, text, topic)) { setError("Escribe un mensaje para enviar."); return; }
    
        setError("");
    
        setText("");
    
        setTick((t) => t + 1);
    
        setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50);
    
    };

    return (
    
        <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        
            <Stack.Screen options={stackHeader} />

            <View style={styles.contacts}>
        
                <Text style={styles.title}>Mensajes</Text>
        
                {contacts.length === 0 ? (
        
                    <Text style={styles.muted}>Aún no tienes conversaciones. Escribe a un vendedor desde una publicación o un pedido.</Text>
                
                ) : (
                
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                    
                        {contacts.map((rut) => (
                    
                            <Pressable key={rut} onPress={() => { setSelected(rut); setTopic(null); setError(""); }} style={[styles.chip, rut === selected && styles.chipOn]}>
                            
                                <Text style={[styles.chipText, rut === selected && { color: "#fff" }]}>{nameOf(rut)}</Text>
                            
                            </Pressable>
                        
                        ))}
                    
                    </ScrollView>
                
                )}
            
            </View>

            {selected ? (
            
                <>
                    <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={styles.chat} onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}>
                
                        <View style={styles.headCard}>
                
                            <Text style={styles.with}>Conversación con {nameOf(selected)}</Text>
                
                            {shownTopic ? (
                
                                <Pressable onPress={() => openTopic(shownTopic)} accessibilityRole="link">
                                
                                    <Text style={styles.topic}>{shownTopic.type === "order" ? "Pedido" : "Producto"}: {shownTopic.name} ›</Text>
                                
                                </Pressable>
                            
                            ) : null}
                            
                            {topic ? (
                            
                                <Pressable onPress={() => setTopic(null)} accessibilityRole="button">
                                
                                    <Text style={styles.clear}>Quitar tema</Text>
                                
                                </Pressable>
                            
                            ) : null}
                        
                        </View>
                        
                        {conversation.length === 0 ? <Text style={styles.muted}>Todavía no hay mensajes.</Text> : null}
                        
                        {conversation.map((m, i) => {
                        
                            const mine = m.from === currentUser.rut;
                            
                            //se avisa de q se habla cuando cambia el tema
                            
                            const showTag = m.topic && topicKey(m.topic) !== topicKey(conversation[i - 1]?.topic);
                            
                            return (
                            
                                <View key={`${m.date}-${i}`} style={[styles.bubble, mine ? styles.mine : styles.theirs]}>
                                
                                    {showTag ? <Text style={[styles.tag, mine && { color: "#e6e0f5" }]}>Sobre: {m.topic.name}</Text> : null}
                                
                                    <Text style={[styles.bubbleText, mine && { color: "#fff" }]}>{m.text}</Text>
                                
                                    <Text style={[styles.time, mine && { color: "#e6e0f5" }]}>{formatDateTime(m.date)}</Text>
                                
                                </View>
                            
                            );
                        
                        })}
                    
                    </ScrollView>

                    <View style={styles.composer}>
                    
                        {error ? <Text style={styles.error}>{error}</Text> : null}
                    
                        <TextInput
                    
                            value={text}
                            onChangeText={(t) => setText(t.slice(0, MAX))}
                            placeholder="Escribe tu mensaje"
                            placeholderTextColor={colors.muted}
                            multiline
                            style={styles.input}
                        
                        />
                        
                        <View style={styles.sendRow}>
                        
                            <Text style={styles.counter}>{text.length}/{MAX}</Text>
                        
                            <Button title="Enviar" onPress={send} disabled={!text.trim()} style={{ paddingHorizontal: 24 }} />
                        
                        </View>
                    
                    </View>
                
                </>
            
            ) : (
            
                <View style={styles.center}><Text style={styles.muted}>Elige una conversación.</Text></View>
            
            )}
        
        </KeyboardAvoidingView>
    
    );

}

const styles = StyleSheet.create({

    center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: colors.background },

    contacts: { padding: 12, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.surface },

    title: { fontFamily: fonts.serif, fontSize: 18, color: colors.primary, marginBottom: 8 },

    muted: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted },

    chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.primary },

    chipOn: { backgroundColor: colors.primary },

    chipText: { fontFamily: fonts.regular, fontSize: 13, color: colors.primary },

    chat: { padding: 12, gap: 8 },

    headCard: { backgroundColor: colors.soft, borderRadius: radius.md, padding: 10, gap: 2, marginBottom: 4 },

    with: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },

    topic: { fontFamily: fonts.semibold, fontSize: 13, color: colors.primary },

    clear: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted, marginTop: 2 },

    tag: { fontFamily: fonts.semibold, fontSize: 11, color: colors.primary, marginBottom: 4 },

    bubble: { maxWidth: "80%", padding: 10, borderRadius: radius.md },

    mine: { alignSelf: "flex-end", backgroundColor: colors.primary },

    theirs: { alignSelf: "flex-start", backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },

    bubbleText: { fontFamily: fonts.regular, fontSize: 14, color: colors.text },

    time: { fontFamily: fonts.regular, fontSize: 10, color: colors.muted, marginTop: 4 },

    composer: { padding: 12, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border, gap: 6 },

    input: { minHeight: 48, maxHeight: 120, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 10, fontFamily: fonts.regular, fontSize: 14, color: colors.text, textAlignVertical: "top" },

    sendRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },

    counter: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted },

    error: { fontFamily: fonts.regular, fontSize: 12, color: colors.error },

});