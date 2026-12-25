import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../context/AuthContext";
import { colors, fonts, radius } from "../theme/theme";
import { addComment, getComments, removeComment, updateComment } from "../utils/comments";
import { answerComment } from "../utils/moderation";
import { dateLabel, shortName } from "../utils/names";
import Button from "./Button";
import ConfirmDialog from "./ConfirmDialog";
import TextField from "./TextField";

const MAX = 300;

const VISIBLE = 5;

//comentarios y preguntas publicas el vendedor de la publicacion puede responder

export default function ItemComments({ itemId, sellerRut }) {

    const { currentUser } = useAuth();
    
    const [comments, setComments] = useState(() => getComments(itemId));
    
    const [text, setText] = useState("");
    
    const [editing, setEditing] = useState(null); //{id, text}
    
    const [replying, setReplying] = useState(null); //{id, text}
    
    const [showAll, setShowAll] = useState(false);
    
    const [toDelete, setToDelete] = useState(null);

    const isAdmin = currentUser?.roles?.includes("administrador") || currentUser?.role === "administrador";
    
    const isSeller = Boolean(currentUser) && currentUser.rut === sellerRut;
    
    const shown = showAll ? comments : comments.slice(0, VISIBLE);

    const publish = () => {
    
        if (!text.trim()) return;
    
        setComments(addComment(itemId, { author: shortName(currentUser.fullName), rut: currentUser.rut, text: text.trim() }));
    
        setText("");
    
    };

    const saveEdit = () => {
    
        if (!editing.text.trim()) return;
    
        setComments(updateComment(itemId, editing.id, currentUser.rut, editing.text.trim()));
    
        setEditing(null);
    
    };

    const sendReply = () => {
    
        if (!replying.text.trim()) return;
    
        answerComment(itemId, replying.id, replying.text);
    
        setComments(getComments(itemId));
    
        setReplying(null);
    
    };

    return (
    
        <View style={styles.panel}>
        
            <Text style={styles.title}>Preguntas y comentarios ({comments.length})</Text>

            {currentUser ? (
        
                <View style={{ gap: 6, marginBottom: 8 }}>
                
                    <TextField label="Escribe tu pregunta o comentario" value={text} onChangeText={(t) => setText(t.slice(0, MAX))} multiline style={{ minHeight: 60, textAlignVertical: "top" }} />
                
                    <Text style={styles.counter}>{text.length}/{MAX}</Text>
                
                    <Button title="Publicar" onPress={publish} disabled={!text.trim()} />
                
                </View>
            
            ) : (
            
                <Text style={styles.muted}>Inicia sesión para comentar.</Text>
            
            )}

            {comments.length === 0 ? <Text style={styles.muted}>Todavía no hay comentarios.</Text> : null}

            {shown.map((c) => {
            
                const own = currentUser && c.rut && c.rut === currentUser.rut;
                
                return (
                
                    <View key={c.id} style={styles.item}>
                    
                        <Text style={styles.author}>{c.author} <Text style={styles.date}>· {dateLabel(c.date)}{c.edited ? " (editado)" : ""}</Text></Text>

                        {editing?.id === c.id ? (
                    
                            <View style={{ gap: 6 }}>
                            
                                <TextField value={editing.text} onChangeText={(t) => setEditing({ id: c.id, text: t.slice(0, MAX) })} multiline style={{ minHeight: 60, textAlignVertical: "top" }} />
                            
                                <View style={styles.actions}>
                            
                                    <Pressable onPress={saveEdit}><Text style={styles.link}>Guardar</Text></Pressable>
                            
                                    <Pressable onPress={() => setEditing(null)}><Text style={styles.muted}>Cancelar</Text></Pressable>
                            
                                </View>
                            
                            </View>
                        
                        ) : (
                        
                            <Text style={styles.text}>{c.text}</Text>
                        
                        )}

                        {c.reply ? (
                        
                            <View style={styles.reply}>
                            
                                <Text style={styles.replyTitle}>Respuesta del vendedor</Text>
                            
                                <Text style={styles.text}>{c.reply.text}</Text>
                            
                            </View>
                        
                        ) : null}

                        {replying?.id === c.id ? (
                        
                            <View style={{ gap: 6, marginTop: 6 }}>
                            
                                <TextField label="Tu respuesta" value={replying.text} onChangeText={(t) => setReplying({ id: c.id, text: t.slice(0, MAX) })} multiline style={{ minHeight: 60, textAlignVertical: "top" }} />
                            
                                <View style={styles.actions}>
                            
                                    <Pressable onPress={sendReply}><Text style={styles.link}>Responder</Text></Pressable>
                            
                                    <Pressable onPress={() => setReplying(null)}><Text style={styles.muted}>Cancelar</Text></Pressable>
                            
                                </View>
                            
                            </View>
                        
                        ) : (
                        
                            <View style={styles.actions}>
                            
                                {isSeller && c.rut && c.rut !== sellerRut && !c.reply ? (
                            
                                    <Pressable onPress={() => setReplying({ id: c.id, text: "" })}><Text style={styles.link}>Responder</Text></Pressable>
                                
                                ) : null}
                                
                                {own && editing?.id !== c.id ? (
                                
                                    <Pressable onPress={() => setEditing({ id: c.id, text: c.text })}><Text style={styles.link}>Editar</Text></Pressable>
                                
                                ) : null}
                                
                                {own || isAdmin ? (
                                
                                    <Pressable onPress={() => setToDelete(c)}><Text style={styles.delete}>Eliminar</Text></Pressable>
                                
                                ) : null}
                            
                            </View>
                            
                        )}
                    
                    </View>
                
                );
            
            })}

            {comments.length > VISIBLE ? (
            
                <Pressable onPress={() => setShowAll((v) => !v)}>
                
                    <Text style={styles.link}>{showAll ? "Ver menos" : `Ver todos (${comments.length})`}</Text>
                
                </Pressable>
            
            ) : null}

            <ConfirmDialog
            
                visible={Boolean(toDelete)}
                title="Eliminar comentario"
                message="¿Seguro que quieres eliminar este comentario?"
                confirmLabel="Eliminar"
                danger
                onCancel={() => setToDelete(null)}
                onConfirm={() => { const t = toDelete; setToDelete(null); setComments(removeComment(itemId, t.id)); }}
            
            />
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    panel: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 14 },

    title: { fontFamily: fonts.serif, fontSize: 16, color: colors.primary, marginBottom: 6 },

    muted: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted, marginBottom: 6 },

    counter: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted, textAlign: "right" },

    item: { paddingVertical: 8, borderTopWidth: 1, borderTopColor: colors.border },

    author: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text },

    date: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted },

    text: { fontFamily: fonts.regular, fontSize: 13, color: colors.text, lineHeight: 19, marginTop: 2 },

    reply: { marginTop: 6, marginLeft: 10, paddingLeft: 10, borderLeftWidth: 3, borderLeftColor: colors.primary },

    replyTitle: { fontFamily: fonts.semibold, fontSize: 12, color: colors.primary },

    actions: { flexDirection: "row", gap: 16, marginTop: 4 },

    link: { fontFamily: fonts.semibold, fontSize: 13, color: colors.primary },

    delete: { fontFamily: fonts.semibold, fontSize: 13, color: colors.error },

});