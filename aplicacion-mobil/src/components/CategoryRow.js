import { ScrollView } from "react-native";
import CategoryTile from "./CategoryTile";

//categorias en una sola fila q se desliza hacia el lado onSelect recibe la categoria tocada

export default function CategoryRow({ categories, onSelect }) {
    
    return (
        
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 8, paddingTop: 4 }}>
        
            {categories.map((cat) => (
            
                <CategoryTile key={cat.id} label={cat.label} icon={cat.icon} style={{ width: 88 }} onPress={() => onSelect(cat)} />
    
        ))}
    
        </ScrollView>

    );

}