import { Redirect, Stack, useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import Button from "../components/Button";
import CardPaymentForm from "../components/CardPaymentForm";
import DeliveryStep from "../components/DeliveryStep";
import PaymentMethodSelector from "../components/PaymentMethodSelector";
import PaymentSuccess from "../components/PaymentSuccess";
import TransferPaymentForm from "../components/TransferPaymentForm";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { decreaseStock } from "../data/catalog";
import { stackHeader } from "../lib/headerOptions";
import { colors, fonts } from "../theme/theme";
import { stringToAddress } from "../utils/addresses";
import { formatDateTime } from "../utils/dates";
import { saveOrder } from "../utils/orders";
import { PAYMENT_LABELS } from "../utils/payment";
import { addressLabel, requiresShipping, shippingCost } from "../utils/shipping";

//pago completo en pasos entrega metodo listo

export default function Checkout() {
    
    const router = useRouter();
    
    const { currentUser, users } = useAuth();
    
    const { items, subtotal, iva, clearCart } = useCart();

    const [step, setStep] = useState("delivery");
    
    const [method, setMethod] = useState("");
    
    const [loading, setLoading] = useState(false);
    
    const [order, setOrder] = useState(null);
    
    const [error, setError] = useState("");
    
    const [wantsShipping, setWantsShipping] = useState(true);
    
    const [addressId, setAddressId] = useState("");

    //en la cuenta las direcciones son texto; aqui se separan en calle, region y comuna
    
    const addresses = (currentUser?.addresses ?? [])
    
        .map((text, i) => ({ ...stringToAddress(text), id: String(i) }))
        
        .filter((a) => a.regionId && a.comuna);

    const address = addresses.find((a) => a.id === addressId) ?? addresses[0];
    
    const needsShipping = requiresShipping(items);
    
    const shipped = needsShipping && wantsShipping;
    
    const envio = shipped && address ? shippingCost(items[0]?.sellerRut ?? "", address.regionId) : 0;
    
    const total = subtotal + iva + envio;
    
    const currentStep = step === "delivery" && !needsShipping ? "method" : step;

    if (!currentUser) {
    
        return (
    
            <>
            
                <Stack.Screen options={stackHeader} />
            
                <View style={styles.center}>
            
                    <Text style={styles.title}>Inicia sesión para pagar</Text>
            
                    <Text style={styles.text}>Necesitamos tu cuenta para guardar tu pedido y tu dirección de entrega.</Text>
            
                    <Button title="Iniciar sesión" onPress={() => router.push("/login")} />
            
                    <Button title="Crear cuenta" variant="outline" onPress={() => router.push("/registro")} style={{ marginTop: 8 }} />
            
                </View>
            
            </>
        
        );
    
    }

    //si el carrito se vacia vuelve al carrito
    
    if (items.length === 0 && step !== "success") return <Redirect href="/(tabs)/carrito" />;

    const finishOrder = (paymentData = {}) => {
        
        if (items.length === 0) return;

        if (shipped && !address) {
        
            setStep("delivery");
        
            return;
        
        }

        //cada compra es a un solo vendedor
        
        const sellers = new Set(items.map((it) => it.sellerRut ?? ""));
        
        if (sellers.size > 1) {
        
            setError("Tu carrito tiene productos de más de un vendedor. Deja solo los de un vendedor para pagar.");
        
            setStep("method");
        
            return;
        
        }

        const sellerRut = items[0].sellerRut ?? "";
        
        const seller = users.find((u) => u.rut === sellerRut);
        
        const payment = { method, label: PAYMENT_LABELS[method] ?? method };

        if (method === "tarjeta") {
        
            payment.last4 = String(paymentData.last4 ?? "").slice(-4);
        
            payment.brand = paymentData.brand ?? "";
        
        }
        
        if (method === "transferencia") payment.transferCode = paymentData.transferCode;

        const newOrder = {
        
            id: Math.floor(100000 + Math.random() * 900000),
            date: formatDateTime(new Date()),
            createdAt: new Date().toISOString(),
            items,
            subtotal,
            iva,
            envio,
            total,
            requiereDespacho: shipped,
            direccionDespacho: shipped ? addressLabel(address) : "",
            sellerRut,
            sellerName: seller?.fullName ?? "",
            payment,
            paymentMethod: payment.label,
        
        };

        saveOrder(currentUser.rut, { ...newOrder, estado: "Recibido" });
        
        decreaseStock(items);
        
        setOrder(newOrder);
        
        clearCart();
        
        setStep("success");
    
    };

    const continueFromMethod = () => {
    
        setError("");
    
        if (method === "tarjeta") return setStep("card");
    
        if (method === "transferencia") return setStep("transfer");
    
        finishOrder();
    
    };

    //simula el tiempo q tarda el pago
    
    const pay = (paymentData) => {
    
        setLoading(true);
    
        setTimeout(() => {
    
            setLoading(false);
    
            finishOrder(paymentData);
    
        }, 800);
    
    };

    return (
    
        <>
        
            <Stack.Screen options={stackHeader} />
        
            <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        
                {currentStep === "delivery" ? (
        
                    <DeliveryStep
                    
                        addresses={addresses}
                        wantsShipping={wantsShipping}
                        onWantsShipping={setWantsShipping}
                        addressId={address?.id ?? ""}
                        onAddress={setAddressId}
                        cost={envio}
                        total={total}
                        onContinue={() => setStep("method")}
                    
                    />
                
                ) : null}

                {currentStep === "method" ? (
                
                    <View>
                    
                        {needsShipping ? <Button title="Cambiar entrega" variant="outline" onPress={() => setStep("delivery")} style={{ marginBottom: 12 }} /> : null}
                    
                        {error ? <Text style={styles.error} accessibilityRole="alert">{error}</Text> : null}
                    
                        <PaymentMethodSelector value={method} onChange={setMethod} onContinue={continueFromMethod} />
                    
                    </View>
                
                ) : null}

                {currentStep === "card" ? <CardPaymentForm onBack={() => setStep("method")} onSubmit={pay} loading={loading} /> : null}

                {currentStep === "transfer" ? <TransferPaymentForm total={total} onBack={() => setStep("method")} onSubmit={pay} loading={loading} /> : null}

                {currentStep === "success" && order ? (
                
                    <PaymentSuccess
                    
                        order={order}
                        onViewOrders={() => router.replace("/(tabs)/cuenta")}
                        onBackHome={() => router.replace("/(tabs)")}
                    
                    />
                
                ) : null}
            
            </ScrollView>
        
        </>
    
    );

}

const styles = StyleSheet.create({

    content: { padding: 16, paddingBottom: 40, maxWidth: 560, width: "100%", alignSelf: "center" },

    center: { flex: 1, padding: 24, justifyContent: "center", backgroundColor: colors.background },

    title: { fontFamily: fonts.serif, fontSize: 20, color: colors.primary, marginBottom: 8, textAlign: "center" },

    text: { fontFamily: fonts.regular, fontSize: 14, color: colors.muted, marginBottom: 16, textAlign: "center" },

    error: { fontFamily: fonts.regular, fontSize: 13, color: colors.error, marginBottom: 10 },

});