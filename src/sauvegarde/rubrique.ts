// Rubrique « Sauvegarde » des paramètres (administrateur) : télécharge une copie sur l'ordinateur.
import { supabase } from "../supabase";
import { collecter } from "./collecte";
import { zip } from "./zip";

export function rubriqueSauvegarde(): HTMLElement {
  const bloc = document.createElement("div");
  const aide = document.createElement("p");
  aide.className = "set-help";
  aide.textContent =
    "Télécharge sur cet ordinateur une copie des données du site et des images qu'il affiche. À refaire après un gros travail. Les mots de passe ne sont pas copiés. Garde ce fichier pour toi : il contient des informations sur les comptes.";
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.className = "set-btn";
  bouton.textContent = "Télécharger une sauvegarde";
  const suivi = document.createElement("p");
  suivi.className = "set-help";
  suivi.setAttribute("role", "status");
  bouton.addEventListener("click", async () => {
    bouton.disabled = true;
    try {
      const { fichiers, bilan } = await collecter(supabase, (m) => (suivi.textContent = m));
      const lien = document.createElement("a");
      lien.href = URL.createObjectURL(zip(fichiers));
      lien.download = `sauvegarde-carte-${new Date().toISOString().slice(0, 10)}.zip`;
      lien.click();
      setTimeout(() => URL.revokeObjectURL(lien.href), 60_000);
      const lignes = Object.values(bilan.tables).reduce((a, b) => a + b, 0);
      suivi.textContent = `Sauvegarde téléchargée : ${lignes} lignes, ${bilan.images} images.${
        bilan.problemes.length ? ` Attention, ${bilan.problemes.length} élément(s) manquant(s) : détail dans bilan.json.` : ""
      }`;
    } catch (e) {
      suivi.textContent = `La sauvegarde a échoué : ${(e as Error).message}`;
    }
    bouton.disabled = false;
  });
  bloc.append(aide, bouton, suivi);
  return bloc;
}
