import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { colors, fonts, radius } from "../theme/theme";
import { dateLabel, shortName } from "../utils/names";
import { hasPurchased } from "../utils/orders";
import { getReviews, removeReview, saveReview } from "../utils/reviews";
import Button from "./Button";
import ConfirmDialog from "./ConfirmDialog";
import StarRating from "./StarRating";
import TextField from "./TextField";

const MAX = 300;

const VISIBLE = 5;

//reseñas de una publicacion solo compradores una por persona

export default function ItemReviews({ itemId, onChange }) {
    
    const { currentUser } = useAuth();
    
    const [reviews, setReviews] = useState(() => getReviews(itemId));
    
    const mine = currentUser ? reviews.find((r) => r.rut === currentUser.rut) : null;
    
    const [stars, setStars] = useState(mine?.stars ?? 0);
    
    const [text, setText] = useState(mine?.text ?? "");
    
    const [error, setError] = useState("");
    
    const [showAll, setShowAll] = useState(false);
    
    const [toDelete, setToDelete] = useState(null);

    const isAdmin = currentUser?.roles?.includes("administrador") || currentUser?.role === "administrador";
    
    const canReview = Boolean(currentUser) && hasPurchased(currentUser.rut, itemId);
    
    const shown = showAll ? reviews : reviews.slice(0, VISIBLE);

    const update = (list) => { setReviews(list); onChange?.(); };

    const submit = () => {
    
        if (stars < 1) { setError("Elige de 1 a 5 estrellas."); return; }
    
        setError("");
    
        update(saveReview(itemId, { rut: currentUser.rut, author: shortName(currentUser.fullName), stars, text: text.trim() }));
    
    };

    return (
    
        <View style={styles.panel}>
        
            <Text style={styles.title}>Reseñas ({reviews.length})</Text>

            {!currentUser ? <Text style={styles.muted}>Inicia sesión para dejar una reseña.</Text> : null}
        
            {currentUser && !canReview ? <Text style={styles.muted}>Solo quienes compraron pueden dejar una reseña.</Text> : null}

            {canReview ? (
        
                <View style={styles.form}>
                
                    <Text style={styles.label}>{mine ? "Editar tu reseña" : "Tu reseña"}</Text>
                
                    <StarRating value={stars} onChange={setStars} size={30} />
                
                    <TextField
                
                        label="Comentario (opcional)"
                        value={text}
                        onChangeText={(t) => setText(t.slice(0, MAX))}
                        multiline
                        style={{ minHeight: 70, textAlignVertical: "top" }}
                    
                    />
                    
                    <Text style={styles.counter}>{text.length}/{MAX}</Text>
                    
                    {error ? <Text style={styles.error}>{error}</Text> : null}
                    
                    <Button title={mine ? "Guardar cambios" : "Publicar reseña"} onPress={submit} />
                
                </View>
            
            ) : null}

            {reviews.length === 0 ? <Text style={styles.muted}>Todavía no hay reseñas.</Text> : null}

            {shown.map((r) => (
            
                <View key={r.id} style={styles.item}>
                
                    <View style={styles.head}>
                
                        <Text style={styles.author}>{r.author}</Text>
                
                        <StarRating value={r.stars} size={14} />
                
                    </View>
                
                    <Text style={styles.date}>{dateLabel(r.date)}{r.edited ? " (editado)" : ""}</Text>
                
                    {r.text ? <Text style={styles.text}>{r.text}</Text> : null}
                
                    {currentUser && (r.rut === currentUser.rut || isAdmin) ? (
                
                        <Pressable onPress={() => setToDelete(r)} accessibilityRole="button">
                        
                            <Text style={styles.delete}>Eliminar</Text>
                        
                        </Pressable>
                    
                    ) : null}
                
                </View>
            
            ))}

            {reviews.length > VISIBLE ? (
            
                <Pressable onPress={() => setShowAll((v) => !v)}>
                
                    <Text style={styles.link}>{showAll ? "Ver menos" : `Ver todas (${reviews.length})`}</Text>
                
                </Pressable>
            
            ) : null}

            <ConfirmDialog
            
                visible={Boolean(toDelete)}
                title="Eliminar reseña"
                message="¿Seguro que quieres eliminar esta reseña?"
                confirmLabel="Eliminar"
                danger
                onCancel={() => setToDelete(null)}
                onConfirm={() => {
                
                    const target = toDelete;
                
                    setToDelete(null);
                
                    if (target.rut === currentUser?.rut) { setStars(0); setText(""); }
                
                    update(removeReview(itemId, target.id));
                
                }}
            
            />
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    panel: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14 },

    title: { fontFamily: fonts.serif, fontSize: 16, color: colors.primary, marginBottom: 6 },

    muted: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted, marginBottom: 6 },

    form: { marginBottom: 10, gap: 6 },

    label: { fontFamily: fonts.semibold, fontSize: 13, color: colors.primary },

    counter: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted, textAlign: "right" },

    error: { fontFamily: fonts.regular, fontSize: 12, color: colors.error },

    item: { paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.border },

    head: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },

    author: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text },

    date: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted, marginBottom: 2 },

    text: { fontFamily: fonts.regular, fontSize: 13, color: colors.text, lineHeight: 19 },

    delete: { fontFamily: fonts.semibold, fontSize: 12, color: colors.error, marginTop: 4 },

    link: { fontFamily: fonts.semibold, fontSize: 13, color: colors.primary, marginTop: 8 },

});