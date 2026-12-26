// Copie des tables gardée sur l'appareil d'une visite à l'autre (IndexedDB). Elle n'est réutilisée que
// si la base dit que la table n'a pas changé (voir memoireDonnees.ts). Toute panne est silencieuse :
// le site se comporte alors comme sans copie.
// Les lignes sont rangées en texte, page par page : le relire ne coûte presque rien et le décodage
// peut se faire par petits morceaux sans figer l'écran.
export interface Copie { etat: string; pages: string[]; ecrit: number }

const MAGASIN = "tables";
let ouverture: Promise<IDBDatabase | null> | null = null;

function ouvrir(): Promise<IDBDatabase | null> {
  return (ouverture ??= new Promise((fini) => {
    try {
      const demande = indexedDB.open("atlas-contenu", 1);
      demande.onupgradeneeded = () => demande.result.createObjectStore(MAGASIN);
      demande.onsuccess = () => fini(demande.result);
      demande.onerror = demande.onblocked = () => fini(null);
      setTimeout(() => fini(null), 3_000); // certains navigateurs ne répondent jamais
    } catch {
      fini(null);
    }
  }));
}

async function faire<T>(mode: IDBTransactionMode, action: (m: IDBObjectStore) => IDBRequest<T>): Promise<T | null> {
  const base = await ouvrir();
  if (!base) return null;
  return new Promise((fini) => {
    try {
      const transaction = base.transaction(MAGASIN, mode);
      const demande = action(transaction.objectStore(MAGASIN));
      transaction.oncomplete = () => fini(demande.result);
      transaction.onerror = transaction.onabort = () => fini(null);
    } catch {
      fini(null);
    }
  });
}

export const lireCopie = (cle: string) => faire<Copie | undefined>("readonly", (m) => m.get(cle));
export const ecrireCopie = (cle: string, copie: Copie) => faire("readwrite", (m) => m.put(copie, cle));
/** Vide tout (déconnexion : rien de ce qui a été lu connecté ne reste sur l'appareil). */
export const oublierCopies = () => faire("readwrite", (m) => m.clear());
