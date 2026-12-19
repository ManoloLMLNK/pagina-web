import { Stack, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import ConfirmDialog from "../components/ConfirmDialog";
import { useAuth } from "../context/AuthContext";
import { stackHeader } from "../lib/headerOptions";
import { colors, fonts, radius } from "../theme/theme";
import { removeComment } from "../utils/comments";
import { formatDateTime } from "../utils/dates";
import { LIMIT_HOURS, getMessages, getPendingChats, getQuestions, hoursSince, isOverdue, removeMessage } from "../utils/moderation";
import { dateLabel } from "../utils/names";

//preguntas y mensajes el admin ve y elimina todo el vendedor ve solo lo suyo

export default function Moderacion() {
    
    const { currentUser, users } = useAuth();
    
    const router = useRouter();
    
    const [tick, setTick] = useState(0);
    
    const [onlyLate, setOnlyLate] = useState(false);
    
    const [toDelete, setToDelete] = useState(null);

    const isAdmin = currentUser?.role === "administrador" || currentUser?.roles?.includes("administrador");
    
    const isSeller = currentUser?.roles?.includes("vendedor");
    
    const nameOf = (rut) => users.find((u) => u.rut === rut)?.fullName ?? rut;

    const { questions, messages, pending } = useMemo(() => {
    
        if (!currentUser) return { questions: [], messages: [], pending: [] };
    
        const isLate = (x) => !x.reply && isOverdue(x.date);
    
        const p = getPendingChats(users);
    
        const isPending = (m) => p.some((x) => x.date === m.date && x.from === m.from && x.to === m.to);
    
        const q = getQuestions().filter((c) => (isAdmin || c.sellerRut === currentUser.rut) && (!onlyLate || isLate(c)));
    
        const m = getMessages()
    
            .filter((x) => isAdmin || x.from === currentUser.rut || x.to === currentUser.rut)
        
            .filter((x) => !onlyLate || (isPending(x) && isOverdue(x.date)))
        
            .reverse();
        
        return { questions: q, messages: m, pending: p };
    
    }, [currentUser, users, tick, onlyLate, isAdmin]);

    if (!currentUser || (!isAdmin && !isSeller)) {
    
        return (
    
            <View style={styles.center}>
            
                <Stack.Screen options={stackHeader} />
            
                <Text style={styles.muted}>Esta sección es solo para vendedores y administradores.</Text>
            
            </View>
        
        );
    
    }

    const confirmDelete = () => {
    
        const { kind, data } = toDelete;
    
        if (kind === "q") removeComment(data.itemId, data.id);
    
        else removeMessage(data);
    
        setToDelete(null);
    
        setTick((t) => t + 1);
    
    };

    const isPending = (m) => pending.some((x) => x.date === m.date && x.from === m.from && x.to === m.to);
    
    const lateBadge = (iso) => <Text style={styles.late}>Sin respuesta hace {hoursSince(iso)} h</Text>;

    return (
    
        <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content}>
        
            <Stack.Screen options={stackHeader} />
        
            <Text style={styles.title}>Preguntas y mensajes</Text>

            <Pressable onPress={() => setOnlyLate((v) => !v)} style={styles.filter}>
        
                <View style={[styles.box, onlyLate && styles.boxOn]}>{onlyLate ? <Text style={styles.tick}>✓</Text> : null}</View>
        
                <Text style={styles.text}>Solo sin respuesta hace más de {LIMIT_HOURS} h</Text>
        
            </Pressable>

            <Text style={styles.section}>Preguntas públicas ({questions.length})</Text>
        
            {questions.length === 0 ? <Text style={styles.muted}>No hay registros.</Text> : null}
        
            {questions.map((c) => (
        
                <View key={`${c.itemId}-${c.id}`} style={styles.card}>
                
                    <Text style={styles.name}>{c.itemName}</Text>
                
                    <Text style={styles.muted}>{c.author} · {dateLabel(c.date)}</Text>
                
                    <Text style={styles.text}>{c.text}</Text>
                
                    {!c.reply && isOverdue(c.date) ? lateBadge(c.date) : null}
                
                    <Text style={styles.muted}>{c.reply ? `Respuesta: ${c.reply.text}` : "Sin responder"}</Text>
                
                    <View style={styles.actions}>
                
                        <Pressable onPress={() => router.push(`/item/${c.itemId}`)}><Text style={styles.link}>Ver publicación</Text></Pressable>
                
                        {isAdmin ? <Pressable onPress={() => setToDelete({ kind: "q", data: c })}><Text style={styles.delete}>Eliminar</Text></Pressable> : null}
                
                    </View>
                
                </View>
            
            ))}

            <Text style={styles.section}>Mensajes privados ({messages.length})</Text>
            
            {messages.length === 0 ? <Text style={styles.muted}>No hay registros.</Text> : null}
            
            {messages.map((m) => (
            
                <View key={`${m.from}-${m.to}-${m.date}`} style={styles.card}>
                
                    <Text style={styles.name}>{nameOf(m.from)} → {nameOf(m.to)}</Text>
                
                    <Text style={styles.muted}>{formatDateTime(m.date)}</Text>
                
                    <Text style={styles.text}>{m.text}</Text>
                
                    {isPending(m) && isOverdue(m.date) ? lateBadge(m.date) : null}
                
                    <View style={styles.actions}>
                
                        {m.to === currentUser.rut ? (
                
                            <Pressable onPress={() => router.push(`/mensajes?con=${m.from}`)}><Text style={styles.link}>Responder</Text></Pressable>
                        
                        ) : null}
                        
                        {isAdmin ? <Pressable onPress={() => setToDelete({ kind: "m", data: m })}><Text style={styles.delete}>Eliminar</Text></Pressable> : null}
                    
                    </View>
                
                </View>
            
            ))}

            <ConfirmDialog
            
                visible={Boolean(toDelete)}
                title="Eliminar"
                message="¿Seguro que quieres eliminar este elemento?"
                confirmLabel="Eliminar"
                danger
                onCancel={() => setToDelete(null)}
                onConfirm={confirmDelete}
            
            />
        
        </ScrollView>
    
    );

}

const styles = StyleSheet.create({

    center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: colors.background },

    content: { padding: 12, paddingBottom: 40, gap: 10 },

    title: { fontFamily: fonts.serif, fontSize: 20, color: colors.primary },

    section: { fontFamily: fonts.serif, fontSize: 16, color: colors.primary, marginTop: 8 },

    filter: { flexDirection: "row", alignItems: "center", gap: 10 },

    box: { width: 22, height: 22, borderRadius: 4, borderWidth: 2, borderColor: colors.primary, alignItems: "center", justifyContent: "center" },

    boxOn: { backgroundColor: colors.primary },

    tick: { color: "#fff", fontSize: 13 },

    card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 12, gap: 3 },

    name: { fontFamily: fonts.semibold, fontSize: 14, color: colors.text },

    muted: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },

    text: { fontFamily: fonts.regular, fontSize: 13, color: colors.text },

    late: { fontFamily: fonts.semibold, fontSize: 12, color: colors.error },

    actions: { flexDirection: "row", gap: 16, marginTop: 4 },

    link: { fontFamily: fonts.semibold, fontSize: 13, color: colors.primary },

    delete: { fontFamily: fonts.semibold, fontSize: 13, color: colors.error },

});