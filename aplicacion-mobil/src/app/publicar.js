import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import Button from "../components/Button";
import FormScreen from "../components/FormScreen";
import SelectField from "../components/SelectField";
import TextField from "../components/TextField";
import { useAuth } from "../context/AuthContext";
import { MAX_DEPTH, TIPOS, addPublication, getCategories, getItemPath, getPublications, updatePublication } from "../data/catalog";
import { stackHeader } from "../lib/headerOptions";
import { showToast } from "../lib/toast";
import { colors, fonts, radius } from "../theme/theme";
import { dmyInput, dmyToIso, isoToDmy, todayIso } from "../utils/dates";
import { pickImages } from "../utils/images";

const MAX_IMAGES = 3;

const REQUIRED = "Campo obligatorio.";

const STORAGE_ERROR = "No hay espacio para guardar. Prueba con menos fotos o con fotos más livianas.";

const LEVEL_LABELS = ["Categoría", "Subcategoría", "Subcategoría (nivel 3)", "Subcategoría (nivel 4)"];

//medidas del producto cada eje cn su unidad

const UNITS = [
    
    { value: "mm", label: "Milímetros (mm)" },
    { value: "cm", label: "Centímetros (cm)" },
    { value: "m", label: "Metros (m)" },

];

const AXES = [

    { key: "ancho", label: "Ancho (X)" },
    { key: "alto", label: "Alto (Y)" },
    { key: "largo", label: "Largo (Z)" },

];

//materiales de ejemplo

const MATERIALS = ["Madera", "Metal", "Plástico", "Vidrio", "Cerámica", "Cuero", "Algodón", "Acero inoxidable", "Aluminio", "Cartón"].map((m) => ({ value: m, label: m }));

const sizeText = (v) => AXES.map((a) => `${a.label.split(" ")[0]} ${v[a.key]} ${v[`${a.key}Unit`]}`).join(" x ");

const EMPTY = { name: "", path: [], ancho: "", anchoUnit: "cm", alto: "", altoUnit: "cm", largo: "", largoUnit: "cm", weight: "", color: "", material: "", ageRestriction: "18", duration: "", offerPercent: "", offerUntil: "", price: "", stock: "", description: "" };

function toFormValues(p) {

    if (!p) return EMPTY;

    return {

        name: p.name ?? "",
        path: getItemPath(p),
        ancho: String(p.dimensions?.ancho?.value ?? ""), anchoUnit: p.dimensions?.ancho?.unit ?? "cm",
        alto: String(p.dimensions?.alto?.value ?? ""), altoUnit: p.dimensions?.alto?.unit ?? "cm",
        largo: String(p.dimensions?.largo?.value ?? ""), largoUnit: p.dimensions?.largo?.unit ?? "cm",
        weight: String(p.weight ?? ""),
        color: p.color ?? "",
        material: p.material ?? "",
        ageRestriction: String(p.ageRestriction ?? "18"),
        duration: typeof p.duration === "string" ? p.duration : "",
        offerPercent: String(p.offer?.percent ?? ""),
        offerUntil: isoToDmy(p.offer?.until),
        price: String(p.price ?? ""),
        stock: p.stock === undefined ? "" : String(p.stock),
        description: p.description ?? "",

    };

}

const onlyDigits = (v) => v.replace(/\D/g, "").slice(0, 9);

const onlyDecimal = (v) => v.replace(",", ".").replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1").slice(0, 8);

//un selector por cada nivel q tenga opciones

function categoryLevels(tipo, path) {

    const levels = [];

    let list = getCategories(tipo);

    for (let i = 0; i < MAX_DEPTH && list.length > 0; i += 1) {

        const selected = list.find((c) => c.id === path[i]);

        levels.push({ options: list.map((c) => ({ value: c.id, label: c.label })), value: selected?.id ?? "" });

        list = selected?.subcategories ?? [];

    }

    return levels;

}

function validate(values, { isProduct, levels, variants, previousOffer }) {

    const errors = {};

    if (values.name.trim().length < 3) errors.name = "Ingresa un nombre de al menos 3 caracteres.";

    levels.forEach((level, i) => { if (!level.value) errors[`level${i}`] = REQUIRED; });

    if (variants.length === 0 && (!values.price || Number(values.price) <= 0)) errors.price = "Ingresa un precio mayor a 0.";

    if (isProduct) {

        if (variants.length === 0 && values.stock === "") errors.stock = REQUIRED;

        const names = variants.map((v) => v.name.trim().toLowerCase());

        if (variants.some((v) => !v.name.trim() || !(Number(v.price) > 0) || v.stock === "")) {

            errors.variants = "Completa nombre, precio y stock de cada variante.";

        } else if (new Set(names).size !== names.length) {

            errors.variants = "Hay variantes con el mismo nombre.";

        }

        AXES.forEach((a) => { if (!(Number(values[a.key]) > 0)) errors[a.key] = "Ingresa una medida mayor a 0."; });

        if (!(Number(values.weight) > 0)) errors.weight = "Ingresa un peso mayor a 0.";

        if (!values.color.trim()) errors.color = REQUIRED;

        if (!values.material.trim()) errors.material = REQUIRED;

    } else {

        const age = Number(values.ageRestriction);

        if (!(age >= 18 && age <= 99)) errors.ageRestriction = "Ingresa una edad entre 18 y 99.";

        if (!values.duration.trim()) errors.duration = REQUIRED;

    }

    if (!values.description.trim()) errors.description = REQUIRED;

    //la oferta es opcional pero si se usa necesita las dos cosas

    if (values.offerPercent || values.offerUntil) {

        const percent = Number(values.offerPercent);

        if (!(percent >= 1 && percent <= 90)) errors.offerPercent = "Ingresa un descuento entre 1 y 90.";

        const untilIso = dmyToIso(values.offerUntil);

        if (!untilIso || (untilIso < todayIso() && untilIso !== previousOffer?.until)) {

            errors.offerUntil = "Usa el formato dd/mm/aaaa con una fecha desde hoy en adelante.";

        }

    }

    return errors;

}

//formulario para publicar o editar un producto o servicio

export default function Publicar() {

    const { currentUser } = useAuth();

    const router = useRouter();

    const params = useLocalSearchParams();

    const tipo = params.tipo === "servicios" ? "servicios" : "productos";

    const editing = params.id ? getPublications().find((p) => p.id === String(params.id)) : null;
    
    const isProduct = tipo === "productos";
    
    const itemLabel = TIPOS[tipo].itemLabel;

    const [values, setValues] = useState(() => toFormValues(editing));
    
    const [images, setImages] = useState(editing?.images ?? []);
    
    const [variants, setVariants] = useState(() => (editing?.variants ?? []).map((v) => ({ ...v, price: String(v.price), stock: String(v.stock) })));
    
    const [errors, setErrors] = useState({});
    
    const [loadingImages, setLoadingImages] = useState(false);

    useEffect(() => { setErrors({}); }, [tipo]);

    if (!currentUser) return null;

    if (editing && editing.sellerRut !== currentUser.rut) {
        
        return (
        
            <View style={styles.center}>
            
                <Stack.Screen options={stackHeader} />
            
                <Text style={styles.muted}>Solo quien publicó puede editar esta publicación.</Text>
            
            </View>
        
        );
    
    }

    const levels = categoryLevels(tipo, values.path);

    const set = (field, sanitize) => (text) => {
    
        setValues((prev) => ({ ...prev, [field]: sanitize ? sanitize(text) : text }));
    
        setErrors((prev) => ({ ...prev, [field]: undefined }));
    
    };

    const setLevel = (index) => (value) => {
    
        setValues((prev) => ({ ...prev, path: [...prev.path.slice(0, index), value] }));
    
        setErrors((prev) => ({ ...prev, level0: undefined, level1: undefined, level2: undefined, level3: undefined }));
    
    };

    const addVariant = () => setVariants((prev) => [...prev, { id: `v-${Date.now()}-${prev.length}`, name: "", price: values.price, stock: "" }]);

    const changeVariant = (id, field, value) => {
    
        const clean = field === "name" ? value.slice(0, 30) : onlyDigits(value);
    
        setVariants((prev) => prev.map((v) => (v.id === id ? { ...v, [field]: clean } : v)));
    
        setErrors((prev) => ({ ...prev, variants: undefined }));
    
    };

    const addPhotos = async (source) => {
    
        const room = MAX_IMAGES - images.length;
    
        if (room <= 0) return;
    
        setLoadingImages(true);
    
        const result = await pickImages(source, room);
    
        setLoadingImages(false);
    
        if (result.error) return setErrors((p) => ({ ...p, images: result.error }));
    
        setImages((prev) => [...prev, ...result.urls].slice(0, MAX_IMAGES));
    
        setErrors((p) => ({ ...p, images: undefined }));
    
    };

    const submit = () => {
    
        if (loadingImages) return;
    
        const newErrors = validate(values, { isProduct, levels, variants, previousOffer: editing?.offer });
    
        if (Object.keys(newErrors).length > 0) return setErrors(newErrors);

        const cleanVariants = isProduct ? variants.map((v) => ({ id: v.id, name: v.name.trim(), price: Number(v.price), stock: Number(v.stock) })) : [];
    
        const hasVariants = cleanVariants.length > 0;

        const data = {
    
            tipo,
            name: values.name.trim(),
            categoria: values.path[0],
            subcategoria: values.path[1] ?? "",
            categoryPath: values.path,
    
            //cn variantes el precio es el menor y el stock la suma de todas
    
            price: hasVariants ? Math.min(...cleanVariants.map((v) => v.price)) : Number(values.price),
            offer: values.offerPercent ? { percent: Number(values.offerPercent), until: dmyToIso(values.offerUntil) } : null,
            variants: cleanVariants,
            ...(isProduct
    
                ? {
    
                    stock: hasVariants ? cleanVariants.reduce((sum, v) => sum + v.stock, 0) : Number(values.stock),
                    size: sizeText(values),
                    dimensions: Object.fromEntries(AXES.map((a) => [a.key, { value: Number(values[a.key]), unit: values[`${a.key}Unit`] }])),
                    weight: Number(values.weight),
                    color: values.color.trim(),
                    material: values.material.trim(),
    
                }
    
                : { ageRestriction: Number(values.ageRestriction), duration: values.duration.trim() }),
    
            description: values.description.trim(),
            images,

        };

        const list = editing ? updatePublication(editing.id, data) : addPublication({ ...data, sellerRut: currentUser.rut, sellerName: currentUser.fullName });

        if (!list) return setErrors({ general: STORAGE_ERROR });

        showToast(editing ? "Publicación actualizada correctamente" : "Publicación creada correctamente");

        router.back();

    };

    return (

        <FormScreen>
        
            <Stack.Screen options={stackHeader} />
        
            <Text style={styles.title}>{editing ? `Editar ${itemLabel.toLowerCase()}` : `Nuevo ${itemLabel.toLowerCase()}`}</Text>
        
            {errors.general ? <Text style={styles.error}>{errors.general}</Text> : null}

            <TextField label={`Nombre del ${itemLabel.toLowerCase()} *`} placeholder="Ej: Audífonos Bluetooth" value={values.name} onChangeText={set("name")} error={errors.name} />

            {levels.map((level, i) => (
        
                <SelectField key={i} label={`${LEVEL_LABELS[i]} *`} placeholder="Selecciona una opción" options={level.options} value={level.value} onChange={setLevel(i)} error={errors[`level${i}`]} />
            
            ))}

            {variants.length === 0 ? (
            
                <TextField label="Precio (CLP) *" placeholder="Ej: 24990" keyboardType="numeric" value={values.price} onChangeText={set("price", onlyDigits)} error={errors.price} />
            
            ) : null}

            {isProduct && variants.length === 0 ? (
            
                <TextField label="Stock (unidades) *" placeholder="Ej: 20" keyboardType="numeric" value={values.stock} onChangeText={set("stock", onlyDigits)} error={errors.stock} />
            
            ) : null}

            {isProduct ? (
            
                <>
                
                    <Text style={styles.sectionTitle}>Medidas *</Text>
                
                    {AXES.map((a) => (
                
                        <View key={a.key} style={{ marginBottom: 4 }}>
                        
                            <Text style={styles.axisLabel}>{a.label}</Text>
                        
                            <View style={styles.axisRow}>
                        
                                <View style={{ width: 160 }}>
                        
                                    <SelectField value={values[`${a.key}Unit`]} options={UNITS} onChange={set(`${a.key}Unit`)} placeholder="Unidad de medida" />
                        
                                </View>
                        
                                <TextField style={{ flex: 1 }} placeholder="Ej: 20" keyboardType="decimal-pad" value={values[a.key]} onChangeText={set(a.key, onlyDecimal)} error={errors[a.key]} />
                        
                            </View>
                        
                        </View>
                    
                    ))}
                    
                    <TextField label="Peso (kg) *" placeholder="Ej: 0.5" keyboardType="decimal-pad" value={values.weight} onChangeText={set("weight", onlyDecimal)} error={errors.weight} />
                    
                    <TextField label="Color *" placeholder="Ej: Negro" value={values.color} onChangeText={set("color")} error={errors.color} />
                    
                    <SelectField label="Material principal *" value={values.material} options={values.material && !MATERIALS.some((m) => m.value === values.material) ? [...MATERIALS, { value: values.material, label: values.material }] : MATERIALS} onChange={set("material")} placeholder="Elige un material" error={errors.material} />
                
                </>
            
            ) : (
            
                <>
                
                    <TextField label="Restricción de edad (mínima) *" placeholder="18" keyboardType="numeric" value={values.ageRestriction} onChangeText={set("ageRestriction", onlyDigits)} error={errors.ageRestriction} />
                
                    <TextField label="Tiempo del servicio *" placeholder="Ej: 2 horas" value={values.duration} onChangeText={set("duration")} error={errors.duration} />
                
                </>
            
            )}

            {isProduct ? (
            
                <View style={styles.section}>
                
                    <Text style={styles.sectionTitle}>Variantes (opcional)</Text>
                
                    <Text style={styles.muted}>Por ejemplo colores o tallas, cada una con su precio y stock.</Text>
                
                    {variants.map((v, i) => (
                
                        <View key={v.id} style={styles.variant}>
                        
                            <TextField label={`Variante ${i + 1}`} placeholder="Nombre (ej: Rojo, talla M)" value={v.name} onChangeText={(t) => changeVariant(v.id, "name", t)} />
                        
                            <View style={styles.row}>
                        
                                <TextField style={{ flex: 1 }} label="Precio" keyboardType="numeric" value={v.price} onChangeText={(t) => changeVariant(v.id, "price", t)} />
                        
                                <TextField style={{ flex: 1 }} label="Stock" keyboardType="numeric" value={v.stock} onChangeText={(t) => changeVariant(v.id, "stock", t)} />
                        
                            </View>
                        
                            <Button title="Quitar variante" variant="danger" onPress={() => setVariants((prev) => prev.filter((x) => x.id !== v.id))} />
                        
                        </View>
                    
                    ))}
                    
                    <Button title="+ Agregar variante" variant="outline" onPress={addVariant} />
                    
                    {errors.variants ? <Text style={styles.error}>{errors.variants}</Text> : null}
                
                </View>
            
            ) : null}

            <View style={styles.section}>
            
                <Text style={styles.sectionTitle}>Oferta por tiempo limitado (opcional)</Text>
            
                <View style={styles.row}>
            
                    <TextField style={{ flex: 1 }} label="Descuento (%)" keyboardType="numeric" value={values.offerPercent} onChangeText={set("offerPercent", (t) => t.replace(/\D/g, "").slice(0, 2))} />
            
                    <TextField style={{ flex: 1.4 }} label="Válida hasta" placeholder="dd/mm/aaaa" keyboardType="number-pad" value={values.offerUntil} onChangeText={set("offerUntil", dmyInput)} />
            
                </View>
            
                {errors.offerPercent || errors.offerUntil ? <Text style={styles.error}>{errors.offerPercent || errors.offerUntil}</Text> : null}
            
            </View>

            <TextField
            
                label="Descripción *"
                placeholder={`Describe tu ${itemLabel.toLowerCase()}`}
                value={values.description}
                onChangeText={set("description", (t) => t.slice(0, 500))}
                multiline
                style={{ marginTop: 8 }}
                error={errors.description}
            
            />

            <View style={styles.section}>
            
                <Text style={styles.sectionTitle}>Fotos (hasta {MAX_IMAGES})</Text>
            
                <View style={styles.photos}>
            
                    {images.map((src, i) => (
            
                        <View key={i} style={{ alignItems: "center" }}>
                        
                            <Image source={{ uri: src }} style={styles.photo} />
                        
                            <Pressable onPress={() => setImages((prev) => prev.filter((_, j) => j !== i))} accessibilityLabel={`Quitar foto ${i + 1}`}>
                        
                                <Text style={styles.remove}>Quitar</Text>
                        
                            </Pressable>
                        
                        </View>
                    
                    ))}
                
                </View>
                
                {images.length < MAX_IMAGES ? (
                
                    <View style={styles.row}>
                    
                        <Button title="Galería" variant="outline" style={{ flex: 1 }} onPress={() => addPhotos("galeria")} disabled={loadingImages} />
                    
                        <Button title="Cámara" variant="outline" style={{ flex: 1 }} onPress={() => addPhotos("camara")} disabled={loadingImages} />
                    
                    </View>
                
                ) : null}
                
                {loadingImages ? <Text style={styles.muted}>Procesando fotos...</Text> : null}
                
                {errors.images ? <Text style={styles.error}>{errors.images}</Text> : null}
            
            </View>

            <Button title={editing ? "Guardar cambios" : `Publicar ${itemLabel.toLowerCase()}`} onPress={submit} style={{ marginTop: 16 }} />
        
        </FormScreen>
    
    );

}

const styles = StyleSheet.create({

    center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: colors.background },

    title: { fontFamily: fonts.serif, fontSize: 20, color: colors.primary, marginBottom: 12 },

    muted: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },

    error: { fontFamily: fonts.regular, fontSize: 12, color: colors.error, marginTop: 4 },

    section: { marginTop: 12, gap: 6 },

    axisLabel: { fontFamily: fonts.semibold, fontSize: 13, color: colors.text, marginBottom: 4 },

    axisRow: { flexDirection: "row", gap: 8, alignItems: "flex-start" },

    sectionTitle: { fontFamily: fonts.semibold, fontSize: 14, color: colors.primary },

    row: { flexDirection: "row", gap: 10 },

    variant: { padding: 10, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.surface, gap: 4 },

    photos: { flexDirection: "row", gap: 10, flexWrap: "wrap" },

    photo: { width: 90, height: 90, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border },

    remove: { fontFamily: fonts.semibold, fontSize: 12, color: colors.error, marginTop: 2 },

});