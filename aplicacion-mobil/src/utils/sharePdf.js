//crea un PDF desde html y lo entrega a la persona

import * as Print from "expo-print";
import * as Sharing from "expo-sharing";

export async function sharePdf(html, dialogTitle = "CompraYa") {

    try {

        const { uri } = await Print.printToFileAsync({ html });

        if (await Sharing.isAvailableAsync()) {

            await Sharing.shareAsync(uri, { mimeType: "application/pdf", dialogTitle, UTI: "com.adobe.pdf" });

            return { ok: true };

        }

    } catch {

        //se intenta de otra forma

    }

    try {

        await Print.printAsync({ html });

        return { ok: true };

    } catch (e) {

        return { ok: false, error: e?.message ?? "No se pudo crear el PDF." };

    }

}