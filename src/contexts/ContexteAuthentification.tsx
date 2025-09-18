import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Utilisateur, Tuteur, Eleve } from '../types';

interface ContexteAuthentificationType {
  utilisateurConnecte: Utilisateur | null;
  connexionEnCours: boolean;
  seConnecter: (email: string, motDePasse: string) => Promise<void>;
  sInscrire: (donneesUtilisateur: any) => Promise<void>;
  seDeconnecter: () => void;
  mettreAJourUtilisateur: (donneesUtilisateur: Partial<Utilisateur>) => void;
}

const ContexteAuthentification = createContext<ContexteAuthentificationType | undefined>(undefined);

export const FournisseurAuthentification = ({ children }: { children: ReactNode }) => {
  const [utilisateurConnecte, setUtilisateurConnecte] = useState<Utilisateur | null>(null);
  const [connexionEnCours, setConnexionEnCours] = useState(true);

  useEffect(() => {
    // Simulation du chargement de l'utilisateur depuis le stockage local
    const utilisateurStocke = localStorage.getItem('utilisateurConnecte');
    if (utilisateurStocke) {
      setUtilisateurConnecte(JSON.parse(utilisateurStocke));
    }
    setConnexionEnCours(false);
  }, []);

  const seConnecter = async (email: string, motDePasse: string) => {
    setConnexionEnCours(true);
    try {
      // Simulation d'une connexion API
      const donneesUtilisateur: Tuteur = {
        id: '1',
        nom: 'Diop',
        prenom: 'Aminata',
        email: email,
        telephone: '+221771234567',
        role: 'tuteur',
        dateInscription: new Date(),
        actif: true,
        specialites: ['Mathématiques', 'Physique'],
        tarifs: {
          'Mathématiques': 5000,
          'Physique': 6000
        },
        disponibilites: [
          { jourSemaine: 1, heureDebut: '08:00', heureFin: '18:00' },
          { jourSemaine: 2, heureDebut: '08:00', heureFin: '18:00' },
          { jourSemaine: 3, heureDebut: '08:00', heureFin: '18:00' }
        ],
        evaluationMoyenne: 4.8,
        nombreEvaluations: 45,
        presentation: 'Tutrice expérimentée en mathématiques et physique',
        experience: '5 ans d\'expérience dans l\'enseignement',
        diplomes: [
          {
            nom: 'Master en Mathématiques',
            etablissement: 'UCAD',
            anneeObtention: 2018,
            niveau: 'Master'
          }
        ],
        languesEnseignees: ['Français', 'Wolof'],
        niveauxAcceptes: ['Collège', 'Lycée', 'Université']
      };
      
      setUtilisateurConnecte(donneesUtilisateur);
      localStorage.setItem('utilisateurConnecte', JSON.stringify(donneesUtilisateur));
    } catch (error) {
      throw new Error('Erreur lors de la connexion');
    } finally {
      setConnexionEnCours(false);
    }
  };

  const sInscrire = async (donneesUtilisateur: any) => {
    setConnexionEnCours(true);
    try {
      // Simulation d'une inscription API
      const nouvelUtilisateur: Utilisateur = {
        id: Date.now().toString(),
        ...donneesUtilisateur,
        dateInscription: new Date(),
        actif: true
      };
      
      setUtilisateurConnecte(nouvelUtilisateur);
      localStorage.setItem('utilisateurConnecte', JSON.stringify(nouvelUtilisateur));
    } catch (error) {
      throw new Error('Erreur lors de l\'inscription');
    } finally {
      setConnexionEnCours(false);
    }
  };

  const seDeconnecter = () => {
    setUtilisateurConnecte(null);
    localStorage.removeItem('utilisateurConnecte');
  };

  const mettreAJourUtilisateur = (donneesUtilisateur: Partial<Utilisateur>) => {
    if (utilisateurConnecte) {
      const utilisateurMisAJour = { ...utilisateurConnecte, ...donneesUtilisateur };
      setUtilisateurConnecte(utilisateurMisAJour);
      localStorage.setItem('utilisateurConnecte', JSON.stringify(utilisateurMisAJour));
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

export const utiliserAuthentification = () => {
  const contexte = useContext(ContexteAuthentification);
  if (contexte === undefined) {
    throw new Error('utiliserAuthentification doit être utilisé dans un FournisseurAuthentification');
  }
  return contexte;
};