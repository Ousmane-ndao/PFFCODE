/*
  # Complétion du schéma pour les fonctionnalités manquantes

  1. Nouvelles Tables
    - `niveaux_scolaires` - Niveaux de la 6ème à la Terminale
    - `cours_niveaux` - Association cours-niveaux
    - `creneaux_disponibles` - Créneaux de disponibilité tuteurs
    - `reservations` - Réservations de sessions
    - `evaluations_detaillees` - Évaluations avec critères détaillés
    - `methodes_paiement_locales` - Orange Money, Wave, etc.
    - `transactions_locales` - Transactions avec paiements locaux

  2. Améliorations
    - Index pour les performances
    - Contraintes de données
    - Politiques RLS étendues
*/

-- Table des niveaux scolaires
CREATE TABLE IF NOT EXISTS niveaux_scolaires (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nom text UNIQUE NOT NULL, -- '6ème', '5ème', etc.
  cycle text NOT NULL CHECK (cycle IN ('Collège', 'Lycée')),
  ordre integer NOT NULL UNIQUE,
  description text,
  actif boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Table d'association cours-niveaux
CREATE TABLE IF NOT EXISTS cours_niveaux (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cours_id uuid REFERENCES sessions_cours(id) ON DELETE CASCADE,
  niveau_id uuid REFERENCES niveaux_scolaires(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE(cours_id, niveau_id)
);

-- Table des créneaux disponibles
CREATE TABLE IF NOT EXISTS creneaux_disponibles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tuteur_id uuid REFERENCES tuteurs(id) ON DELETE CASCADE,
  date_creneau date NOT NULL,
  heure_debut time NOT NULL,
  heure_fin time NOT NULL,
  type_session text DEFAULT 'individuel' CHECK (type_session IN ('individuel', 'groupe')),
  prix numeric(10,2) NOT NULL,
  places_disponibles integer DEFAULT 1,
  places_reservees integer DEFAULT 0,
  statut text DEFAULT 'disponible' CHECK (statut IN ('disponible', 'reserve', 'complet', 'annule')),
  matiere_id uuid REFERENCES matieres(id),
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Table des réservations
CREATE TABLE IF NOT EXISTS reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creneau_id uuid REFERENCES creneaux_disponibles(id) ON DELETE CASCADE,
  eleve_id uuid REFERENCES eleves(id) ON DELETE CASCADE,
  statut text DEFAULT 'en_attente' CHECK (statut IN ('en_attente', 'confirmee', 'annulee', 'terminee')),
  prix_paye numeric(10,2),
  notes_eleve text,
  date_reservation timestamptz DEFAULT now(),
  date_confirmation timestamptz,
  date_annulation timestamptz,
  motif_annulation text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Table des évaluations détaillées
CREATE TABLE IF NOT EXISTS evaluations_detaillees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES sessions_cours(id) ON DELETE CASCADE,
  reservation_id uuid REFERENCES reservations(id) ON DELETE CASCADE,
  evaluateur_id uuid REFERENCES profils(id) NOT NULL,
  evalue_id uuid REFERENCES profils(id) NOT NULL,
  note_globale integer NOT NULL CHECK (note_globale >= 1 AND note_globale <= 5),
  criteres_notes jsonb DEFAULT '{}', -- {"pedagogie": 5, "ponctualite": 4, etc.}
  commentaire text NOT NULL,
  recommande boolean DEFAULT false,
  points_forts text[],
  points_amelioration text[],
  visible_public boolean DEFAULT true,
  signale boolean DEFAULT false,
  motif_signalement text,
  created_at timestamptz DEFAULT now()
);

-- Table des méthodes de paiement locales
CREATE TABLE IF NOT EXISTS methodes_paiement_locales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nom text UNIQUE NOT NULL, -- 'Orange Money', 'Wave', etc.
  code text UNIQUE NOT NULL, -- 'OM', 'WAVE', etc.
  type text NOT NULL CHECK (type IN ('mobile_money', 'carte', 'virement')),
  frais_pourcentage numeric(5,2) DEFAULT 0,
  frais_fixe numeric(10,2) DEFAULT 0,
  montant_min numeric(10,2) DEFAULT 100,
  montant_max numeric(10,2) DEFAULT 1000000,
  delai_traitement text DEFAULT 'Instantané',
  actif boolean DEFAULT true,
  configuration jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Table des transactions locales
CREATE TABLE IF NOT EXISTS transactions_locales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  utilisateur_id uuid REFERENCES profils(id) NOT NULL,
  methode_paiement_id uuid REFERENCES methodes_paiement_locales(id) NOT NULL,
  type_transaction text NOT NULL CHECK (type_transaction IN ('paiement_session', 'abonnement', 'recharge_compte')),
  reference_externe text, -- session_id, abonnement_id, etc.
  montant numeric(12,2) NOT NULL,
  frais numeric(10,2) DEFAULT 0,
  montant_total numeric(12,2) GENERATED ALWAYS AS (montant + frais) STORED,
  devise text DEFAULT 'XOF',
  numero_telephone text,
  reference_transaction text UNIQUE,
  reference_operateur text,
  statut text DEFAULT 'en_attente' CHECK (statut IN ('en_attente', 'en_cours', 'reussie', 'echec', 'annulee', 'remboursee')),
  message_statut text,
  date_initiation timestamptz DEFAULT now(),
  date_completion timestamptz,
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Table des comptes utilisateurs (portefeuille virtuel)
CREATE TABLE IF NOT EXISTS comptes_utilisateurs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  utilisateur_id uuid REFERENCES profils(id) UNIQUE NOT NULL,
  solde_disponible numeric(12,2) DEFAULT 0,
  solde_en_attente numeric(12,2) DEFAULT 0,
  devise text DEFAULT 'XOF',
  derniere_transaction timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Table des mouvements de compte
CREATE TABLE IF NOT EXISTS mouvements_compte (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  compte_id uuid REFERENCES comptes_utilisateurs(id) ON DELETE CASCADE,
  transaction_id uuid REFERENCES transactions_locales(id),
  type_mouvement text NOT NULL CHECK (type_mouvement IN ('credit', 'debit')),
  montant numeric(12,2) NOT NULL,
  solde_avant numeric(12,2) NOT NULL,
  solde_apres numeric(12,2) NOT NULL,
  description text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Insertion des niveaux scolaires par défaut
INSERT INTO niveaux_scolaires (nom, cycle, ordre, description) VALUES
('6ème', 'Collège', 1, 'Première année du collège'),
('5ème', 'Collège', 2, 'Deuxième année du collège'),
('4ème', 'Collège', 3, 'Troisième année du collège'),
('3ème', 'Collège', 4, 'Dernière année du collège - Brevet'),
('2nde', 'Lycée', 5, 'Première année du lycée'),
('1ère', 'Lycée', 6, 'Deuxième année du lycée'),
('Terminale', 'Lycée', 7, 'Dernière année du lycée - Baccalauréat')
ON CONFLICT (nom) DO NOTHING;

-- Insertion des méthodes de paiement locales
INSERT INTO methodes_paiement_locales (nom, code, type, frais_pourcentage, montant_min, montant_max, delai_traitement) VALUES
('Orange Money', 'OM', 'mobile_money', 1.5, 100, 500000, 'Instantané'),
('Wave', 'WAVE', 'mobile_money', 1.0, 100, 1000000, 'Instantané'),
('Free Money', 'FM', 'mobile_money', 1.2, 100, 300000, 'Instantané'),
('Carte Visa', 'VISA', 'carte', 2.5, 1000, 2000000, '2-3 minutes'),
('Carte Mastercard', 'MC', 'carte', 2.5, 1000, 2000000, '2-3 minutes')
ON CONFLICT (nom) DO NOTHING;

-- Activation RLS
ALTER TABLE niveaux_scolaires ENABLE ROW LEVEL SECURITY;
ALTER TABLE cours_niveaux ENABLE ROW LEVEL SECURITY;
ALTER TABLE creneaux_disponibles ENABLE ROW LEVEL SECURITY;
ALTER TABLE reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE evaluations_detaillees ENABLE ROW LEVEL SECURITY;
ALTER TABLE methodes_paiement_locales ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions_locales ENABLE ROW LEVEL SECURITY;
ALTER TABLE comptes_utilisateurs ENABLE ROW LEVEL SECURITY;
ALTER TABLE mouvements_compte ENABLE ROW LEVEL SECURITY;

-- Politiques RLS pour niveaux scolaires (lecture publique)
CREATE POLICY "Tout le monde peut voir les niveaux scolaires"
  ON niveaux_scolaires FOR SELECT
  TO authenticated
  USING (actif = true);

-- Politiques RLS pour créneaux disponibles
CREATE POLICY "Tout le monde peut voir les créneaux disponibles"
  ON creneaux_disponibles FOR SELECT
  TO authenticated
  USING (statut = 'disponible');

CREATE POLICY "Tuteurs peuvent gérer leurs créneaux"
  ON creneaux_disponibles FOR ALL
  TO authenticated
  USING (auth.uid() = tuteur_id);

-- Politiques RLS pour réservations
CREATE POLICY "Utilisateurs peuvent voir leurs réservations"
  ON reservations FOR SELECT
  TO authenticated
  USING (
    auth.uid() = eleve_id OR 
    auth.uid() IN (
      SELECT tuteur_id FROM creneaux_disponibles 
      WHERE id = creneau_id
    )
  );

CREATE POLICY "Élèves peuvent créer des réservations"
  ON reservations FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = eleve_id);

-- Politiques RLS pour évaluations détaillées
CREATE POLICY "Évaluations publiques visibles"
  ON evaluations_detaillees FOR SELECT
  TO authenticated
  USING (visible_public = true AND signale = false);

CREATE POLICY "Utilisateurs peuvent créer leurs évaluations"
  ON evaluations_detaillees FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = evaluateur_id);

-- Politiques RLS pour transactions
CREATE POLICY "Utilisateurs peuvent voir leurs transactions"
  ON transactions_locales FOR SELECT
  TO authenticated
  USING (auth.uid() = utilisateur_id);

CREATE POLICY "Utilisateurs peuvent créer leurs transactions"
  ON transactions_locales FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = utilisateur_id);

-- Politiques RLS pour comptes utilisateurs
CREATE POLICY "Utilisateurs peuvent voir leur compte"
  ON comptes_utilisateurs FOR SELECT
  TO authenticated
  USING (auth.uid() = utilisateur_id);

-- Triggers pour updated_at
CREATE TRIGGER update_creneaux_updated_at BEFORE UPDATE ON creneaux_disponibles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_reservations_updated_at BEFORE UPDATE ON reservations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions_locales FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_comptes_updated_at BEFORE UPDATE ON comptes_utilisateurs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Index pour les performances
CREATE INDEX IF NOT EXISTS idx_niveaux_ordre ON niveaux_scolaires(ordre);
CREATE INDEX IF NOT EXISTS idx_creneaux_tuteur_date ON creneaux_disponibles(tuteur_id, date_creneau);
CREATE INDEX IF NOT EXISTS idx_creneaux_disponibles ON creneaux_disponibles(statut, date_creneau) WHERE statut = 'disponible';
CREATE INDEX IF NOT EXISTS idx_reservations_eleve ON reservations(eleve_id, statut);
CREATE INDEX IF NOT EXISTS idx_reservations_creneau ON reservations(creneau_id);
CREATE INDEX IF NOT EXISTS idx_evaluations_evalue ON evaluations_detaillees(evalue_id, visible_public);
CREATE INDEX IF NOT EXISTS idx_transactions_utilisateur ON transactions_locales(utilisateur_id, statut);
CREATE INDEX IF NOT EXISTS idx_transactions_reference ON transactions_locales(reference_transaction);

-- Fonction pour créer automatiquement un compte utilisateur
CREATE OR REPLACE FUNCTION create_user_account()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO comptes_utilisateurs (utilisateur_id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger pour créer automatiquement un compte
CREATE TRIGGER create_account_on_profile_insert
  AFTER INSERT ON profils
  FOR EACH ROW
  EXECUTE FUNCTION create_user_account();

-- Fonction pour mettre à jour les places réservées
CREATE OR REPLACE FUNCTION update_creneau_places()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NEW.statut = 'confirmee' THEN
    UPDATE creneaux_disponibles 
    SET places_reservees = places_reservees + 1,
        statut = CASE 
          WHEN places_reservees + 1 >= places_disponibles THEN 'complet'
          ELSE 'reserve'
        END
    WHERE id = NEW.creneau_id;
  ELSIF TG_OP = 'UPDATE' AND OLD.statut != 'confirmee' AND NEW.statut = 'confirmee' THEN
    UPDATE creneaux_disponibles 
    SET places_reservees = places_reservees + 1,
        statut = CASE 
          WHEN places_reservees + 1 >= places_disponibles THEN 'complet'
          ELSE 'reserve'
        END
    WHERE id = NEW.creneau_id;
  ELSIF TG_OP = 'UPDATE' AND OLD.statut = 'confirmee' AND NEW.statut != 'confirmee' THEN
    UPDATE creneaux_disponibles 
    SET places_reservees = places_reservees - 1,
        statut = CASE 
          WHEN places_reservees - 1 = 0 THEN 'disponible'
          ELSE 'reserve'
        END
    WHERE id = NEW.creneau_id;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger pour mettre à jour les places
CREATE TRIGGER update_places_on_reservation_change
  AFTER INSERT OR UPDATE ON reservations
  FOR EACH ROW
  EXECUTE FUNCTION update_creneau_places();