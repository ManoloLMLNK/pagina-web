import { Stack } from "expo-router";
import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Button from "../components/Button";
import ConfirmDialog from "../components/ConfirmDialog";
import SearchBar from "../components/SearchBar";
import TextField from "../components/TextField";
import { MAX_DEPTH, TIPOS, addCategory, getCategories, removeCategory, updateCategory } from "../data/catalog";
import { stackHeader } from "../lib/headerOptions";
import { useFocusRefresh } from "../lib/useFocusRefresh";
import { colors, fonts, radius } from "../theme/theme";
import { matchesSearch } from "../utils/search";

const MIN_LENGTH = 3;

const MAX_LENGTH = 60;

const VALID_NAME = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9][A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 &,.()-]*$/;

const CLOSED = { open: false, mode: "create", parent: null, target: null };

function validate(label) {

    const clean = label.trim();

    if (clean.length < MIN_LENGTH) return `Ingrese al menos ${MIN_LENGTH} caracteres.`;

    if (clean.length > MAX_LENGTH) return `Máximo ${MAX_LENGTH} caracteres.`;

    if (!VALID_NAME.test(clean)) return "Use solo letras, números y & , . ( ) -";

    return "";

}

const labelsOf = (node) => [node.label, ...node.subcategories.flatMap(labelsOf)];

//el administrador crea edita y elimina categorias y subcategorias

export default function Categorias() {
    
    const refresh = useFocusRefresh();
    
    const [tipo, setTipo] = useState("productos");
    
    const [search, setSearch] = useState("");
    
    const [dialog, setDialog] = useState(CLOSED);
    
    const [label, setLabel] = useState("");
    
    const [error, setError] = useState("");
    
    const [toDelete, setToDelete] = useState(null);
    
    const [notice, setNotice] = useState("");

    const categories = getCategories(tipo).filter((c) => matchesSearch(labelsOf(c), search));

    const openCreate = (parent = null) => { setLabel(""); setError(""); setDialog({ open: true, mode: "create", parent, target: null }); };
    
    const openEdit = (target) => { setLabel(target.label); setError(""); setDialog({ open: true, mode: "edit", parent: null, target }); };
    
    const closeDialog = () => setDialog(CLOSED);

    const submit = () => {
    
        const problem = validate(label);
    
        if (problem) return setError(problem);
    
        const result = dialog.mode === "edit"
    
            ? updateCategory({ tipo, id: dialog.target.id, label: label.trim() })
        
            : addCategory({ tipo, label: label.trim(), parentId: dialog.parent?.id ?? null });
        
        if (!result.ok) return setError(result.error);
    
        closeDialog();
    
        refresh();
    
    };

    const confirmDelete = () => {
    
        if (toDelete) {
    
            const result = removeCategory(toDelete.tipo, toDelete.id);
    
            if (result.ok) refresh();
    
            else setNotice(result.error);
    
        }
    
        setToDelete(null);
    
    };

    const dialogTitle =
    
        dialog.mode === "edit"
        
            ? "Editar categoría"
            
            : dialog.parent
            
                ? `Nueva subcategoría en ${dialog.parent.label}`
                
                : `Nueva categoría de ${TIPOS[tipo].label.toLowerCase()}`;

    const renderNode = (node, depth) => (

        <View key={node.id} style={depth === 1 ? styles.card : styles.sub}>
        
            <View style={styles.row}>
        
                <Text style={[styles.nodeName, depth === 1 && styles.top]}>{node.label}</Text>
        
                {!node.custom ? <Text style={styles.badge}>Predeterminada</Text> : null}
        
            </View>
        
            <View style={styles.actions}>
        
                {depth < MAX_DEPTH ? (
        
                    <Pressable onPress={() => openCreate(node)} accessibilityRole="button"><Text style={styles.link}>+ Subcategoría</Text></Pressable>
                
                ) : null}
                
                {node.custom ? (
                
                    <>
                    
                        <Pressable onPress={() => openEdit(node)} accessibilityRole="button"><Text style={styles.link}>Editar</Text></Pressable>
                    
                        <Pressable onPress={() => setToDelete({ tipo, id: node.id, label: node.label, isCategory: depth === 1 })} accessibilityRole="button">
                    
                            <Text style={[styles.link, { color: colors.error }]}>Eliminar</Text>
                    
                        </Pressable>
                    
                    </>
                
                ) : null}
            
            </View>
            
            {node.subcategories.length > 0 ? (
            
                <View style={{ marginLeft: 12, marginTop: 6 }}>{node.subcategories.map((s) => renderNode(s, depth + 1))}</View>
            
            ) : depth === 1 ? (
            
                <Text style={styles.muted}>Esta categoría aún no tiene subcategorías.</Text>
            
            ) : null}
        
        </View>
    
    );

    return (
    
        <View style={{ flex: 1, backgroundColor: colors.background }}>
        
            <Stack.Screen options={stackHeader} />
        
            <SearchBar placeholder="Buscar categoría" onChangeText={setSearch} />
        
            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        
                <View style={styles.tabs}>
        
                    {Object.keys(TIPOS).map((key) => (
        
                        <Pressable key={key} onPress={() => setTipo(key)} style={[styles.tab, tipo === key && styles.tabOn]} accessibilityRole="tab" accessibilityState={{ selected: tipo === key }}>
                        
                            <Text style={[styles.tabText, tipo === key && { color: "#fff" }]}>{TIPOS[key].label}</Text>
                        
                        </Pressable>
                    
                    ))}
                
                </View>
                
                <Button title={`+ Nueva categoría de ${TIPOS[tipo].label.toLowerCase()}`} onPress={() => openCreate(null)} />

                {categories.length === 0 ? <Text style={styles.muted}>No se encontraron categorías.</Text> : null}
                
                {categories.map((c) => renderNode(c, 1))}
            
            </ScrollView>

            <Modal visible={dialog.open} transparent animationType="fade" onRequestClose={closeDialog}>
            
                <View style={styles.overlay}>
            
                    <View style={styles.modal}>
            
                        <Text style={styles.modalTitle}>{dialogTitle}</Text>
            
                        <TextField label="Nombre *" value={label} onChangeText={(t) => { setLabel(t.slice(0, MAX_LENGTH)); setError(""); }} error={error} placeholder="Ej: Jardinería" autoFocus />
            
                        <View style={styles.modalActions}>
            
                            <Button title="Cancelar" variant="outline" onPress={closeDialog} style={{ flexGrow: 1 }} />
            
                            <Button title={dialog.mode === "edit" ? "Guardar cambios" : "Crear"} onPress={submit} style={{ flexGrow: 1 }} />
            
                        </View>
            
                    </View>
            
                </View>
            
            </Modal>

            <ConfirmDialog
            
                visible={Boolean(toDelete)}
                title={toDelete?.isCategory ? "Eliminar categoría" : "Eliminar subcategoría"}
                message={toDelete ? `¿Seguro que quieres eliminar "${toDelete.label}"? También se eliminarán sus subcategorías, si tiene.` : ""}
                confirmLabel="Eliminar"
                danger
                onConfirm={confirmDelete}
                onCancel={() => setToDelete(null)}
            
            />
            
            <ConfirmDialog visible={Boolean(notice)} title="No se pudo eliminar" message={notice} confirmLabel="Entendido" onConfirm={() => setNotice("")} />
        
        </View>
    
    );

}

const styles = StyleSheet.create({

    content: { padding: 12, paddingBottom: 40, gap: 10 },

    tabs: { flexDirection: "row", gap: 8 },

    tab: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },

    tabOn: { backgroundColor: colors.primary, borderColor: colors.primary },

    tabText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text },

    card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 12 },

    sub: { borderLeftWidth: 2, borderLeftColor: colors.border, paddingLeft: 10, paddingVertical: 6 },

    row: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 8 },

    nodeName: { fontFamily: fonts.regular, fontSize: 14, color: colors.text, flexShrink: 1 },

    top: { fontFamily: fonts.serif, fontSize: 17, color: colors.primary },

    badge: { fontFamily: fonts.regular, fontSize: 11, color: colors.muted, backgroundColor: colors.soft, paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.pill, overflow: "hidden" },

    actions: { flexDirection: "row", flexWrap: "wrap", gap: 16, marginTop: 4 },

    link: { fontFamily: fonts.semibold, fontSize: 13, color: colors.primary, paddingVertical: 4 },

    muted: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted, marginTop: 6 },

    overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "center", padding: 24 },

    modal: { backgroundColor: colors.surface, borderRadius: radius.md, padding: 20 },

    modalTitle: { fontFamily: fonts.serif, fontSize: 18, color: colors.primary, marginBottom: 12 },

    modalActions: { flexDirection: "row", gap: 8 },

});