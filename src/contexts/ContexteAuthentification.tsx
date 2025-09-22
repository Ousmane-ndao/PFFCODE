import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Utilisateur } from '../types';

interface ContexteAuthentificationType {
  utilisateurConnecte: Utilisateur | null;
  connexionEnCours: boolean;
  seConnecter: (email: string, motDePasse: string) => Promise<void>;
  sInscrire: (donneesUtilisateur: Omit<Utilisateur, 'id' | 'dateInscription' | 'actif'> & { motDePasse: string }) => Promise<void>;
  seDeconnecter: () => void;
  mettreAJourUtilisateur: (donneesUtilisateur: Partial<Utilisateur>) => void;
}

const ContexteAuthentification = createContext<ContexteAuthentificationType | undefined>(undefined);

export const FournisseurAuthentification = ({ children }: { children: ReactNode }) => {
  const [utilisateurConnecte, setUtilisateurConnecte] = useState<Utilisateur | null>(null);
  const [connexionEnCours, setConnexionEnCours] = useState(true);

  // Chargement depuis localStorage
  useEffect(() => {
    const utilisateurStocke = localStorage.getItem('utilisateurConnecte');
    if (utilisateurStocke) {
      try {
        setUtilisateurConnecte(JSON.parse(utilisateurStocke));
      } catch (err) {
        console.error('Erreur de parsing JSON :', err);
        localStorage.removeItem('utilisateurConnecte');
      }
    }
    setConnexionEnCours(false);
  }, []);

  // Gestion de la "base" d'utilisateurs dans localStorage
  const recupererUtilisateurs = (): Utilisateur[] => {
    const utilisateursStockes = localStorage.getItem('utilisateurs');
    if (utilisateursStockes) {
      try {
        return JSON.parse(utilisateursStockes);
      } catch {
        return [];
      }
    }
    return [];
  };

  const sauvegarderUtilisateurs = (utilisateurs: Utilisateur[]) => {
    localStorage.setItem('utilisateurs', JSON.stringify(utilisateurs));
  };

  // Se connecter
  const seConnecter = async (email: string, motDePasse: string) => {
    setConnexionEnCours(true);
    try {
      const utilisateurs = recupererUtilisateurs();
      const utilisateur = utilisateurs.find(u => u.email === email);

      if (!utilisateur) {
        throw new Error('Utilisateur non trouvé');
      }
      if ((utilisateur as any).motDePasse !== motDePasse) {
        throw new Error('Mot de passe incorrect');
      }

      setUtilisateurConnecte(utilisateur);
      localStorage.setItem('utilisateurConnecte', JSON.stringify(utilisateur));
    } catch (error: any) {
      throw new Error(error.message || 'Erreur lors de la connexion');
    } finally {
      setConnexionEnCours(false);
    }
  };

  // S'inscrire
  const sInscrire = async (donneesUtilisateur: Omit<Utilisateur, 'id' | 'dateInscription' | 'actif'> & { motDePasse: string }) => {
    setConnexionEnCours(true);
    try {
      const utilisateurs = recupererUtilisateurs();

      if (utilisateurs.some(u => u.email === donneesUtilisateur.email)) {
        throw new Error('Un utilisateur avec cet email existe déjà');
      }

      const nouvelUtilisateur: Utilisateur & { motDePasse: string } = {
        id: Date.now().toString(),
        ...donneesUtilisateur,
        dateInscription: new Date(),
        actif: true
      };

      utilisateurs.push(nouvelUtilisateur);
      sauvegarderUtilisateurs(utilisateurs);

      setUtilisateurConnecte(nouvelUtilisateur);
      localStorage.setItem('utilisateurConnecte', JSON.stringify(nouvelUtilisateur));
    } catch (error: any) {
      throw new Error(error.message || 'Erreur lors de l\'inscription');
    } finally {
      setConnexionEnCours(false);
    }
  };

  // Déconnexion
  const seDeconnecter = () => {
    setUtilisateurConnecte(null);
    localStorage.removeItem('utilisateurConnecte');
  };

  // Mise à jour utilisateur
  const mettreAJourUtilisateur = (donneesUtilisateur: Partial<Utilisateur>) => {
    if (utilisateurConnecte) {
      const utilisateurMisAJour = { ...utilisateurConnecte, ...donneesUtilisateur };
      setUtilisateurConnecte(utilisateurMisAJour);
      localStorage.setItem('utilisateurConnecte', JSON.stringify(utilisateurMisAJour));

      // Mise à jour dans la "base" d'utilisateurs
      const utilisateurs = recupererUtilisateurs();
      const index = utilisateurs.findIndex(u => u.id === utilisateurConnecte.id);
      if (index !== -1) {
        utilisateurs[index] = { ...utilisateurs[index], ...donneesUtilisateur };
        sauvegarderUtilisateurs(utilisateurs);
      }
    }
  };

  const valeur = {
    utilisateurConnecte,
    connexionEnCours,
    seConnecter,
    sInscrire,
    seDeconnecter,
    mettreAJourUtilisateur,
  };

  return (
      <ContexteAuthentification.Provider value={valeur}>
        {children}
      </ContexteAuthentification.Provider>
  );
};

// Hook personnalisé
export const utiliserAuthentification = () => {
  const contexte = useContext(ContexteAuthentification);
  if (contexte === undefined) {
    throw new Error('utiliserAuthentification doit être utilisé dans un FournisseurAuthentification');
  }
  return contexte;
};
