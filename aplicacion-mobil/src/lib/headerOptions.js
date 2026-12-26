import HeaderLogo from "../components/HeaderLogo";
import { colors } from "../theme/theme";

//encabezado de las pantallas q no son pestañas

export const stackHeader = {

    headerShown: true,

    headerStyle: { backgroundColor: colors.header },

    headerTintColor: colors.primary,

    headerTitle: () => <HeaderLogo />,

    headerTitleAlign: "center",

    headerBackTitleVisible: false,

};