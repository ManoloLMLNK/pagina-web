import { categoryLabel } from "../data/catalog";
import { formatDuration, formatMinAge, formatSize, formatWeight } from "./itemInfo";

//ficha tecnica solo se muestran los datos q tienen valor
//acepta tanto los datos nuevos cm los antiguos

export function specs(item) {

    const size = typeof item.size === "object" ? formatSize(item.size) : item.size;

    const weight = typeof item.weight === "number" ? formatWeight(item.weight) : item.weight ? `${item.weight}` : "";

    const minAge = item.minAge ?? item.ageRestriction;

    const duration = item.duration ? formatDuration(item.duration) : "";

    return [

        ["Categoría", categoryLabel(item)],

        ["Tamaño", size && size !== "—" ? size : ""],

        ["Peso", weight && weight !== "—" ? weight : ""],

        ["Color", item.color],

        ["Material principal", item.material],

        ["Restricción de edad", Number(minAge) > 0 ? formatMinAge(minAge) : ""],

        ["Duración", duration],

    ].filter(([, value]) => value);

}