/*
  # Schéma de base de données pour Kay diague.sn

  1. Nouvelles Tables
    - `profils` - Profils utilisateurs étendus
    - `tuteurs` - Informations spécifiques aux tuteurs
    - `eleves` - Informations spécifiques aux élèves
    - `matieres` - Matières disponibles
    - `specialites_tuteurs` - Relation tuteurs-matières
    - `sessions_cours` - Sessions de cours
    - `disponibilites` - Créneaux de disponibilité des tuteurs
    - `evaluations` - Évaluations des sessions
    - `messages` - Système de messagerie
    - `conversations` - Conversations entre utilisateurs
    - `paiements` - Transactions financières
    - `abonnements` - Abonnements des élèves
    - `documents_partages` - Documents partagés
    - `notifications` - Notifications système
    - `statistiques_tuteurs` - Statistiques des tuteurs
    - `progression_eleves` - Suivi de progression des élèves

  2. Sécurité
    - Enable RLS sur toutes les tables
    - Politiques d'accès basées sur les rôles
    - Authentification Supabase intégrée
*/

-- Extension pour UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table des profils utilisateurs
CREATE TABLE IF NOT EXISTS profils (
  id uuid REFERENCES auth.users(id) PRIMARY KEY,
  nom text NOT NULL,
  prenom text NOT NULL,
  email text UNIQUE NOT NULL,
  telephone text,
  avatar_url text,
  role text NOT NULL CHECK (role IN ('tuteur', 'eleve', 'admin')),
  date_inscription timestamptz DEFAULT now(),
  derniere_connexion timestamptz,
  actif boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Table des matières
CREATE TABLE IF NOT EXISTS matieres (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nom text UNIQUE NOT NULL,
  description text,
  icone text,
  couleur text DEFAULT '#3B82F6',
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Table des tuteurs
CREATE TABLE IF NOT EXISTS tuteurs (
  id uuid REFERENCES profils(id) PRIMARY KEY,
  presentation text,
  experience text,
  diplomes jsonb DEFAULT '[]',
  langues_enseignees text[] DEFAULT '{}',
  niveaux_acceptes text[] DEFAULT '{}',
  tarif_horaire_min numeric(10,2) DEFAULT 0,
  tarif_horaire_max numeric(10,2) DEFAULT 0,
  evaluation_moyenne numeric(3,2) DEFAULT 0,
  nombre_evaluations integer DEFAULT 0,
  nombre_sessions_total integer DEFAULT 0,
  revenus_total numeric(12,2) DEFAULT 0,
  statut text DEFAULT 'actif' CHECK (statut IN ('actif', 'inactif', 'suspendu')),
  verifie boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Table des élèves
CREATE TABLE IF NOT EXISTS eleves (
  id uuid REFERENCES profils(id) PRIMARY KEY,
  niveau_etudes text,
  objectifs text,
  matieres_preferees text[] DEFAULT '{}',
  budget_mensuel numeric(10,2),
  heures_apprentissage_total integer DEFAULT 0,
  sessions_suivies integer DEFAULT 0,
  progression_moyenne numeric(5,2) DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Table des spécialités des tuteurs
CREATE TABLE IF NOT EXISTS specialites_tuteurs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tuteur_id uuid REFERENCES tuteurs(id) ON DELETE CASCADE,
  matiere_id uuid REFERENCES matieres(id) ON DELETE CASCADE,
  tarif_horaire numeric(10,2) NOT NULL,
  niveau_expertise text DEFAULT 'intermediaire' CHECK (niveau_expertise IN ('debutant', 'intermediaire', 'avance', 'expert')),
  created_at timestamptz DEFAULT now(),
  UNIQUE(tuteur_id, matiere_id)
);

-- Table des disponibilités
CREATE TABLE IF NOT EXISTS disponibilites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tuteur_id uuid REFERENCES tuteurs(id) ON DELETE CASCADE,
  jour_semaine integer NOT NULL CHECK (jour_semaine >= 0 AND jour_semaine <= 6),
  heure_debut time NOT NULL,
  heure_fin time NOT NULL,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  UNIQUE(tuteur_id, jour_semaine, heure_debut, heure_fin)
);

-- Table des sessions de cours
CREATE TABLE IF NOT EXISTS sessions_cours (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tuteur_id uuid REFERENCES tuteurs(id) NOT NULL,
  eleve_id uuid REFERENCES eleves(id) NOT NULL,
  matiere_id uuid REFERENCES matieres(id) NOT NULL,
  titre text NOT NULL,
  description text,
  date_heure_debut timestamptz NOT NULL,
  date_heure_fin timestamptz NOT NULL,
  duree_minutes integer GENERATED ALWAYS AS (EXTRACT(EPOCH FROM (date_heure_fin - date_heure_debut))/60) STORED,
  statut text DEFAULT 'programmee' CHECK (statut IN ('programmee', 'en_cours', 'terminee', 'annulee', 'reportee')),
  prix numeric(10,2) NOT NULL,
  lien_videoconference text,
  notes_tuteur text,
  notes_eleve text,
  enregistrement_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Table des évaluations
CREATE TABLE IF NOT EXISTS evaluations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES sessions_cours(id) ON DELETE CASCADE,
  evaluateur_id uuid REFERENCES profils(id) NOT NULL,
  evalue_id uuid REFERENCES profils(id) NOT NULL,
  note_globale integer NOT NULL CHECK (note_globale >= 1 AND note_globale <= 5),
  commentaire text,
  criteres jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Table des conversations
CREATE TABLE IF NOT EXISTS conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  participant1_id uuid REFERENCES profils(id) NOT NULL,
  participant2_id uuid REFERENCES profils(id) NOT NULL,
  derniere_activite timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  UNIQUE(participant1_id, participant2_id)
);

-- Table des messages
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid REFERENCES conversations(id) ON DELETE CASCADE,
  expediteur_id uuid REFERENCES profils(id) NOT NULL,
  contenu text NOT NULL,
  type_message text DEFAULT 'texte' CHECK (type_message IN ('texte', 'fichier', 'image', 'audio')),
  fichier_url text,
  lu boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Table des abonnements
CREATE TABLE IF NOT EXISTS abonnements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  eleve_id uuid REFERENCES eleves(id) ON DELETE CASCADE,
  type_abonnement text NOT NULL CHECK (type_abonnement IN ('basique', 'premium', 'illimite')),
  date_debut timestamptz NOT NULL,
  date_fin timestamptz NOT NULL,
  prix numeric(10,2) NOT NULL,
  sessions_incluses integer,
  sessions_utilisees integer DEFAULT 0,
  actif boolean DEFAULT true,
  auto_renouvellement boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Table des paiements
CREATE TABLE IF NOT EXISTS paiements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  utilisateur_id uuid REFERENCES profils(id) NOT NULL,
  type_paiement text NOT NULL CHECK (type_paiement IN ('session', 'abonnement')),
  reference_id uuid, -- session_id ou abonnement_id
  montant numeric(12,2) NOT NULL,
  devise text DEFAULT 'XOF',
  methode_paiement text NOT NULL CHECK (methode_paiement IN ('stripe', 'paypal', 'mobile_money', 'virement')),
  statut text DEFAULT 'en_attente' CHECK (statut IN ('en_attente', 'valide', 'echec', 'rembourse', 'annule')),
  transaction_id text,
  frais_plateforme numeric(10,2) DEFAULT 0,
  montant_net numeric(12,2),
  date_transaction timestamptz DEFAULT now(),
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Table des documents partagés
CREATE TABLE IF NOT EXISTS documents_partages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES sessions_cours(id) ON DELETE CASCADE,
  proprietaire_id uuid REFERENCES profils(id) NOT NULL,
  nom_fichier text NOT NULL,
  type_fichier text NOT NULL,
  taille_fichier bigint,
  url_fichier text NOT NULL,
  description text,
  visible_eleve boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Table des notifications
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  utilisateur_id uuid REFERENCES profils(id) ON DELETE CASCADE,
  type_notification text NOT NULL CHECK (type_notification IN ('session_programmee', 'session_annulee', 'nouveau_message', 'evaluation_recue', 'paiement_effectue', 'rappel_session')),
  titre text NOT NULL,
  message text NOT NULL,
  lue boolean DEFAULT false,
  action_url text,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Table des statistiques tuteurs
CREATE TABLE IF NOT EXISTS statistiques_tuteurs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tuteur_id uuid REFERENCES tuteurs(id) ON DELETE CASCADE,
  periode_debut date NOT NULL,
  periode_fin date NOT NULL,
  sessions_donnees integer DEFAULT 0,
  heures_enseignees numeric(8,2) DEFAULT 0,
  revenus numeric(12,2) DEFAULT 0,
  nouveaux_eleves integer DEFAULT 0,
  taux_completion numeric(5,2) DEFAULT 0,
  note_moyenne numeric(3,2) DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  UNIQUE(tuteur_id, periode_debut, periode_fin)
);

-- Table de progression des élèves
CREATE TABLE IF NOT EXISTS progression_eleves (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  eleve_id uuid REFERENCES eleves(id) ON DELETE CASCADE,
  matiere_id uuid REFERENCES matieres(id) NOT NULL,
  niveau_initial text,
  niveau_actuel text,
  objectifs text[],
  competences_acquises text[],
  points_amelioration text[],
  progression_pourcentage numeric(5,2) DEFAULT 0,
  derniere_evaluation timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(eleve_id, matiere_id)
);

-- Activation RLS
ALTER TABLE profils ENABLE ROW LEVEL SECURITY;
ALTER TABLE tuteurs ENABLE ROW LEVEL SECURITY;
ALTER TABLE eleves ENABLE ROW LEVEL SECURITY;
ALTER TABLE matieres ENABLE ROW LEVEL SECURITY;
ALTER TABLE specialites_tuteurs ENABLE ROW LEVEL SECURITY;
ALTER TABLE disponibilites ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions_cours ENABLE ROW LEVEL SECURITY;
ALTER TABLE evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE abonnements ENABLE ROW LEVEL SECURITY;
ALTER TABLE paiements ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents_partages ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE statistiques_tuteurs ENABLE ROW LEVEL SECURITY;
ALTER TABLE progression_eleves ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour profils
CREATE POLICY "Utilisateurs peuvent voir leur propre profil"
  ON profils FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Utilisateurs peuvent modifier leur propre profil"
  ON profils FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

-- Politiques RLS pour tuteurs
CREATE POLICY "Tuteurs peuvent voir leur propre profil"
  ON tuteurs FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Tout le monde peut voir les tuteurs actifs"
  ON tuteurs FOR SELECT
  TO authenticated
  USING (statut = 'actif');

-- Politiques RLS pour sessions
CREATE POLICY "Participants peuvent voir leurs sessions"
  ON sessions_cours FOR SELECT
  TO authenticated
  USING (auth.uid() = tuteur_id OR auth.uid() = eleve_id);

CREATE POLICY "Tuteurs peuvent créer des sessions"
  ON sessions_cours FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = tuteur_id);

-- Politiques RLS pour messages
CREATE POLICY "Participants peuvent voir leurs messages"
  ON messages FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM conversations 
      WHERE id = conversation_id 
      AND (participant1_id = auth.uid() OR participant2_id = auth.uid())
    )
  );

-- Politiques RLS pour notifications
CREATE POLICY "Utilisateurs peuvent voir leurs notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (auth.uid() = utilisateur_id);

-- Insertion des matières par défaut
INSERT INTO matieres (nom, description, icone, couleur) VALUES
('Mathématiques', 'Algèbre, géométrie, analyse', '📐', '#3B82F6'),
('Physique', 'Mécanique, thermodynamique, électricité', '⚡', '#8B5CF6'),
('Chimie', 'Chimie organique, inorganique, analytique', '🧪', '#10B981'),
('Biologie', 'Biologie cellulaire, génétique, écologie', '🧬', '#059669'),
('Français', 'Grammaire, littérature, expression écrite', '📚', '#DC2626'),
('Anglais', 'Grammaire, conversation, littérature', '🇬🇧', '#7C3AED'),
('Histoire', 'Histoire du monde, civilisations', '🏛️', '#B45309'),
('Géographie', 'Géographie physique et humaine', '🌍', '#0891B2'),
('Informatique', 'Programmation, algorithmique, bases de données', '💻', '#1F2937'),
('Philosophie', 'Logique, éthique, métaphysique', '🤔', '#6B7280')
ON CONFLICT (nom) DO NOTHING;

-- Fonctions utilitaires
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers pour updated_at
CREATE TRIGGER update_profils_updated_at BEFORE UPDATE ON profils FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tuteurs_updated_at BEFORE UPDATE ON tuteurs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_eleves_updated_at BEFORE UPDATE ON eleves FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_sessions_updated_at BEFORE UPDATE ON sessions_cours FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_progression_updated_at BEFORE UPDATE ON progression_eleves FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_sessions_tuteur_date ON sessions_cours(tuteur_id, date_heure_debut);
CREATE INDEX IF NOT EXISTS idx_sessions_eleve_date ON sessions_cours(eleve_id, date_heure_debut);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id, created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_utilisateur ON notifications(utilisateur_id, created_at);
CREATE INDEX IF NOT EXISTS idx_evaluations_session ON evaluations(session_id);
CREATE INDEX IF NOT EXISTS idx_disponibilites_tuteur ON disponibilites(tuteur_id, jour_semaine);