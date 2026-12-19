import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { colors, fonts, radius } from "../theme/theme";
import { dateLabel, firstName } from "../utils/names";
import { CANCELLED, getOrders, orderSellerRut } from "../utils/orders";
import { getReviewStats, getReviews, removeReview, saveReview } from "../utils/reviews";
import Button from "./Button";
import ConfirmDialog from "./ConfirmDialog";
import StarRating from "./StarRating";
import TextField from "./TextField";

const MAX = 300;

const VISIBLE = 5;

//calificacion del vendedor solo quienes le compraron

export default function SellerRating({ sellerRut, sellerName }) {

    const { currentUser } = useAuth();

    const key = `vendedor_${sellerRut}`;

    const [reviews, setReviews] = useState(() => getReviews(key));

    const mine = currentUser ? reviews.find((r) => r.rut === currentUser.rut) : null;

    const [stars, setStars] = useState(mine?.stars ?? 0);

    const [text, setText] = useState(mine?.text ?? "");

    const [error, setError] = useState("");

    const [showAll, setShowAll] = useState(false);

    const [toDelete, setToDelete] = useState(null);

    const isAdmin = currentUser?.roles?.includes("administrador") || currentUser?.role === "administrador";
    
    const boughtFromSeller = Boolean(currentUser) && currentUser.rut !== sellerRut &&
    
        getOrders(currentUser.rut).some((o) => o.estado !== CANCELLED && orderSellerRut(o) === sellerRut);

    const stats = getReviewStats(key);
    
    const shown = showAll ? reviews : reviews.slice(0, VISIBLE);

    const submit = () => {
    
        if (stars < 1) { setError("Elige de 1 a 5 estrellas."); return; }
    
        setError("");
    
        setReviews(saveReview(key, { rut: currentUser.rut, author: firstName(currentUser.fullName), stars, text: text.trim() }));
    
    };

    return (
    
        <View style={styles.panel}>
        
            <Text style={styles.title}>Vendedor: {sellerName}</Text>
        
            <View style={styles.row}>
        
                <StarRating value={stats.average} size={16} />
        
                <Text style={styles.muted}>{stats.count > 0 ? `${stats.average} (${stats.count})` : "Sin calificaciones"}</Text>
        
            </View>

            {boughtFromSeller ? (
        
                <View style={styles.form}>
                
                    <Text style={styles.label}>{mine ? "Editar tu calificación" : "Califica a este vendedor"}</Text>
                
                    <StarRating value={stars} onChange={setStars} size={28} />
                
                    <TextField label="Comentario (opcional)" value={text} onChangeText={(t) => setText(t.slice(0, MAX))} multiline style={{ minHeight: 60, textAlignVertical: "top" }} />
                
                    {error ? <Text style={styles.error}>{error}</Text> : null}
                
                    <Button title={mine ? "Guardar cambios" : "Calificar"} onPress={submit} />
                
                </View>
            
            ) : currentUser && currentUser.rut !== sellerRut ? (
            
                <Text style={styles.muted}>Podrás calificar al vendedor cuando le compres.</Text>
            
            ) : null}

            {shown.map((r) => (
            
                <View key={r.id} style={styles.item}>
                
                    <View style={styles.row}>
                
                        <Text style={styles.author}>{r.author}</Text>
                
                        <StarRating value={r.stars} size={13} />
                
                    </View>
                
                    <Text style={styles.date}>{dateLabel(r.date)}{r.edited ? " (editado)" : ""}</Text>
                
                    {r.text ? <Text style={styles.text}>{r.text}</Text> : null}
                
                    {currentUser && (r.rut === currentUser.rut || isAdmin) ? (
                
                        <Pressable onPress={() => setToDelete(r)}><Text style={styles.delete}>Eliminar</Text></Pressable>
                    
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
                title="Eliminar calificación"
                message="¿Seguro que quieres eliminar esta calificación?"
                confirmLabel="Eliminar"
                danger
                onCancel={() => setToDelete(null)}
                onConfirm={() => {
                
                    const target = toDelete;
                
                    setToDelete(null);
                
                    if (target.rut === currentUser?.rut) { setStars(0); setText(""); }
                
                    setReviews(removeReview(key, target.id));
                
                }}
            
            />
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    panel: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14 },

    title: { fontFamily: fonts.serif, fontSize: 16, color: colors.primary, marginBottom: 4 },

    row: { flexDirection: "row", alignItems: "center", gap: 8, justifyContent: "space-between" },

    muted: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted },

    form: { marginVertical: 10, gap: 6 },

    label: { fontFamily: fonts.semibold, fontSize: 13, color: colors.primary },

    error: { fontFamily: fonts.regular, fontSize: 12, color: colors.error },

    item: { paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.border, marginTop: 6 },

    author: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text },

    date: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted },

    text: { fontFamily: fonts.regular, fontSize: 13, color: colors.text, lineHeight: 19 },

    delete: { fontFamily: fonts.semibold, fontSize: 12, color: colors.error, marginTop: 4 },

    link: { fontFamily: fonts.semibold, fontSize: 13, color: colors.primary, marginTop: 8 },

});