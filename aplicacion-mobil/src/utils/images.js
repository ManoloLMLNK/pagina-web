//fotos de las publicaciones se eligen de la galeria o se sacan cn la camara
//se reducen a 600 px para q quepan en el almacenamiento del celular

import * as ImagePicker from "expo-image-picker";

import * as ImageManipulator from "expo-image-manipulator";

async function shrink(uri, maxSize = 600, quality = 0.7) {

    const result = await ImageManipulator.manipulateAsync(uri, [{ resize: { width: maxSize } }], {

        compress: quality,

        format: ImageManipulator.SaveFormat.JPEG,

        base64: true,

    });

    return `data:image/jpeg;base64,${result.base64}`;

}

export async function pickImages(source, limit = 3) {

    try {

        let result;

        if (source === "camara") {

            const perm = await ImagePicker.requestCameraPermissionsAsync();

            if (!perm.granted) return { error: "Necesitas dar permiso a la cámara para sacar fotos." };

            result = await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 0.8 });

        } else {

            const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (!perm.granted) return { error: "Necesitas dar permiso a la galería para elegir fotos." };

            result = await ImagePicker.launchImageLibraryAsync({

                mediaTypes: ["images"],

                allowsMultipleSelection: limit > 1,

                selectionLimit: limit,

                quality: 0.8,

            });

        }

        if (result.canceled) return { urls: [] };

        const urls = await Promise.all(result.assets.slice(0, limit).map((a) => shrink(a.uri)));

        return { urls };

    } catch {

        return { error: "No se pudo leer la imagen. Prueba con otra foto." };

    }

}