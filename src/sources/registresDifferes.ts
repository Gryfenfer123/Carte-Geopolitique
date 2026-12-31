// Les registres pèsent lourd : ils ne sont téléchargés qu'à l'ouverture de la page « Sources ».
export default async () => (await import("virtual:registres-sources")).default;
