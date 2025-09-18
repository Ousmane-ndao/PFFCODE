import React, { useState, useEffect } from 'react';
import { Search, Filter, Star, MapPin, Clock, DollarSign, BookOpen, User, Video, MessageSquare, Heart, Users } from 'lucide-react';
import { utiliserAuthentification } from '../../contexts/ContexteAuthentification';

interface Tuteur {
  id: string;
  nom: string;
  prenom: string;
  avatar?: string;
  specialites: string[];
  niveauxAcceptes: string[];
  evaluationMoyenne: number;
  nombreEvaluations: number;
  tarifHoraire: number;
  experience: string;
  presentation: string;
  languesEnseignees: string[];
  disponible: boolean;
  prochainCreneau?: Date;
  nombreSessionsTotal: number;
  localisation: string;
  verifie: boolean;
}

interface FiltresRecherche {
  matiere: string;
  niveau: string;
  tarifMin: number;
  tarifMax: number;
  noteMin: number;
  disponibilite: 'tous' | 'maintenant' | 'aujourd_hui' | 'cette_semaine';
  langue: string;
  typeSession: 'tous' | 'individuel' | 'groupe';
}

const RechercheTuteurs: React.FC = () => {
  const { utilisateurConnecte } = utiliserAuthentification();
  const [tuteurs, setTuteurs] = useState<Tuteur[]>([]);
  const [tuteursAffiches, setTuteursAffiches] = useState<Tuteur[]>([]);
  const [recherche, setRecherche] = useState('');
  const [filtresOuverts, setFiltresOuverts] = useState(false);
  const [tuteursFavoris, setTuteursFavoris] = useState<string[]>([]);
  const [chargement, setChargement] = useState(true);
  
  const [filtres, setFiltres] = useState<FiltresRecherche>({
    matiere: '',
    niveau: '',
    tarifMin: 0,
    tarifMax: 50000,
    noteMin: 0,
    disponibilite: 'tous',
    langue: '',
    typeSession: 'tous'
  });

  // Données simulées des tuteurs
  useEffect(() => {
    const tuteursSimules: Tuteur[] = [
      {
        id: '1',
        nom: 'Diop',
        prenom: 'Aminata',
        specialites: ['Mathématiques', 'Physique'],
        niveauxAcceptes: ['Collège', 'Lycée', 'Université'],
        evaluationMoyenne: 4.8,
        nombreEvaluations: 45,
        tarifHoraire: 7500,
        experience: '5 ans d\'expérience dans l\'enseignement',
        presentation: 'Professeure passionnée de mathématiques avec une approche pédagogique adaptée à chaque élève.',
        languesEnseignees: ['Français', 'Wolof'],
        disponible: true,
        prochainCreneau: new Date(2024, 0, 16, 14, 0),
        nombreSessionsTotal: 156,
        localisation: 'Dakar, Plateau',
        verifie: true
      },
      {
        id: '2',
        nom: 'Fall',
        prenom: 'Omar',
        specialites: ['Physique', 'Chimie'],
        niveauxAcceptes: ['Lycée', 'Université'],
        evaluationMoyenne: 4.6,
        nombreEvaluations: 32,
        tarifHoraire: 8000,
        experience: '3 ans d\'expérience en cours particuliers',
        presentation: 'Ingénieur physicien, spécialisé dans la préparation aux examens et concours.',
        languesEnseignees: ['Français', 'Anglais'],
        disponible: true,
        prochainCreneau: new Date(2024, 0, 16, 16, 30),
        nombreSessionsTotal: 89,
        localisation: 'Dakar, Almadies',
        verifie: true
      },
      {
        id: '3',
        nom: 'Cissé',
        prenom: 'Mariem',
        specialites: ['Français', 'Littérature'],
        niveauxAcceptes: ['Collège', 'Lycée'],
        evaluationMoyenne: 4.9,
        nombreEvaluations: 67,
        tarifHoraire: 6000,
        experience: '7 ans d\'enseignement en lycée',
        presentation: 'Professeure de français passionnée par la littérature et l\'expression écrite.',
        languesEnseignees: ['Français'],
        disponible: false,
        nombreSessionsTotal: 203,
        localisation: 'Dakar, Mermoz',
        verifie: true
      },
      {
        id: '4',
        nom: 'Sarr',
        prenom: 'Ibrahima',
        specialites: ['Anglais', 'Espagnol'],
        niveauxAcceptes: ['Collège', 'Lycée', 'Université'],
        evaluationMoyenne: 4.7,
        nombreEvaluations: 28,
        tarifHoraire: 5500,
        experience: '4 ans d\'expérience en langues étrangères',
        presentation: 'Polyglotte passionné, spécialisé dans l\'apprentissage conversationnel des langues.',
        languesEnseignees: ['Français', 'Anglais', 'Espagnol'],
        disponible: true,
        prochainCreneau: new Date(2024, 0, 17, 10, 0),
        nombreSessionsTotal: 76,
        localisation: 'Dakar, Sacré-Cœur',
        verifie: false
      },
      {
        id: '5',
        nom: 'Ndiaye',
        prenom: 'Fatou',
        specialites: ['Biologie', 'Chimie'],
        niveauxAcceptes: ['Lycée', 'Université'],
        evaluationMoyenne: 4.5,
        nombreEvaluations: 19,
        tarifHoraire: 7000,
        experience: '2 ans d\'expérience en sciences naturelles',
        presentation: 'Doctorante en biologie, spécialisée dans les sciences du vivant et la préparation aux concours.',
        languesEnseignees: ['Français', 'Anglais'],
        disponible: true,
        prochainCreneau: new Date(2024, 0, 18, 9, 0),
        nombreSessionsTotal: 45,
        localisation: 'Dakar, Fann',
        verifie: true
      }
    ];

    setTuteurs(tuteursSimules);
    setTuteursAffiches(tuteursSimules);
    setChargement(false);
  }, []);

  // Filtrage des tuteurs
  useEffect(() => {
    let tuteursFiltres = tuteurs.filter(tuteur => {
      // Recherche textuelle
      const correspondRecherche = recherche === '' || 
        tuteur.nom.toLowerCase().includes(recherche.toLowerCase()) ||
        tuteur.prenom.toLowerCase().includes(recherche.toLowerCase()) ||
        tuteur.specialites.some(s => s.toLowerCase().includes(recherche.toLowerCase())) ||
        tuteur.presentation.toLowerCase().includes(recherche.toLowerCase());

      // Filtres
      const correspondMatiere = filtres.matiere === '' || tuteur.specialites.includes(filtres.matiere);
      const correspondNiveau = filtres.niveau === '' || tuteur.niveauxAcceptes.includes(filtres.niveau);
      const correspondTarif = tuteur.tarifHoraire >= filtres.tarifMin && tuteur.tarifHoraire <= filtres.tarifMax;
      const correspondNote = tuteur.evaluationMoyenne >= filtres.noteMin;
      const correspondLangue = filtres.langue === '' || tuteur.languesEnseignees.includes(filtres.langue);
      
      let correspondDisponibilite = true;
      if (filtres.disponibilite === 'maintenant') {
        correspondDisponibilite = tuteur.disponible;
      } else if (filtres.disponibilite === 'aujourd_hui') {
        correspondDisponibilite = tuteur.prochainCreneau ? 
          tuteur.prochainCreneau.toDateString() === new Date().toDateString() : false;
      }

      return correspondRecherche && correspondMatiere && correspondNiveau && 
             correspondTarif && correspondNote && correspondLangue && correspondDisponibilite;
    });

    // Tri par pertinence (note, nombre d'évaluations, disponibilité)
    tuteursFiltres.sort((a, b) => {
      if (a.disponible && !b.disponible) return -1;
      if (!a.disponible && b.disponible) return 1;
      if (a.evaluationMoyenne !== b.evaluationMoyenne) return b.evaluationMoyenne - a.evaluationMoyenne;
      return b.nombreEvaluations - a.nombreEvaluations;
    });

    setTuteursAffiches(tuteursFiltres);
  }, [tuteurs, recherche, filtres]);

  const matieres = ['Mathématiques', 'Physique', 'Chimie', 'Biologie', 'Français', 'Anglais', 'Espagnol', 'Histoire', 'Géographie'];
  const niveaux = ['Collège', 'Lycée', 'Université'];
  const langues = ['Français', 'Anglais', 'Espagnol', 'Wolof'];

  const gererChangementFiltre = (cle: keyof FiltresRecherche, valeur: any) => {
    setFiltres(prev => ({ ...prev, [cle]: valeur }));
  };

  const basculerFavori = (tuteurId: string) => {
    setTuteursFavoris(prev => 
      prev.includes(tuteurId) 
        ? prev.filter(id => id !== tuteurId)
        : [...prev, tuteurId]
    );
  };

  const reinitialiserFiltres = () => {
    setFiltres({
      matiere: '',
      niveau: '',
      tarifMin: 0,
      tarifMax: 50000,
      noteMin: 0,
      disponibilite: 'tous',
      langue: '',
      typeSession: 'tous'
    });
  };

  const obtenirInitiales = (prenom: string, nom: string) => {
    return `${prenom[0]}${nom[0]}`.toUpperCase();
  };

  const formaterTarif = (tarif: number) => {
    return `${tarif.toLocaleString()} CFA/h`;
  };

  if (chargement) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <Search className="mr-3 text-blue-600" size={28} />
              Recherche de Tuteurs
            </h2>
            <p className="text-gray-600 mt-1">
              Trouvez le tuteur parfait parmi {tuteurs.length} professionnels qualifiés
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            <span className="text-sm text-gray-600">
              {tuteursAffiches.length} tuteur{tuteursAffiches.length > 1 ? 's' : ''} trouvé{tuteursAffiches.length > 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col space-y-4">
          {/* Recherche principale */}
          <div className="flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
                placeholder="Rechercher par nom, matière ou spécialité..."
              />
            </div>
            <button
              onClick={() => setFiltresOuverts(!filtresOuverts)}
              className={`flex items-center space-x-2 px-6 py-3 border rounded-lg transition-colors ${
                filtresOuverts ? 'bg-blue-50 border-blue-500 text-blue-700' : 'border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Filter size={20} />
              <span>Filtres</span>
            </button>
          </div>

          {/* Filtres avancés */}
          {filtresOuverts && (
            <div className="border-t pt-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Matière</label>
                  <select
                    value={filtres.matiere}
                    onChange={(e) => gererChangementFiltre('matiere', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Toutes les matières</option>
                    {matieres.map(matiere => (
                      <option key={matiere} value={matiere}>{matiere}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Niveau</label>
                  <select
                    value={filtres.niveau}
                    onChange={(e) => gererChangementFiltre('niveau', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Tous les niveaux</option>
                    {niveaux.map(niveau => (
                      <option key={niveau} value={niveau}>{niveau}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Note minimum</label>
                  <select
                    value={filtres.noteMin}
                    onChange={(e) => gererChangementFiltre('noteMin', parseFloat(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value={0}>Toutes les notes</option>
                    <option value={4.5}>4.5+ étoiles</option>
                    <option value={4.0}>4.0+ étoiles</option>
                    <option value={3.5}>3.5+ étoiles</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Disponibilité</label>
                  <select
                    value={filtres.disponibilite}
                    onChange={(e) => gererChangementFiltre('disponibilite', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="tous">Tous</option>
                    <option value="maintenant">Disponible maintenant</option>
                    <option value="aujourd_hui">Aujourd'hui</option>
                    <option value="cette_semaine">Cette semaine</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tarif minimum (CFA/h)</label>
                  <input
                    type="number"
                    value={filtres.tarifMin}
                    onChange={(e) => gererChangementFiltre('tarifMin', parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tarif maximum (CFA/h)</label>
                  <input
                    type="number"
                    value={filtres.tarifMax}
                    onChange={(e) => gererChangementFiltre('tarifMax', parseInt(e.target.value) || 50000)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Langue</label>
                  <select
                    value={filtres.langue}
                    onChange={(e) => gererChangementFiltre('langue', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Toutes les langues</option>
                    {langues.map(langue => (
                      <option key={langue} value={langue}>{langue}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={reinitialiserFiltres}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Réinitialiser
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Liste des tuteurs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {tuteursAffiches.map((tuteur) => (
          <div key={tuteur.id} className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="p-6">
              {/* En-tête du profil */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    {tuteur.avatar ? (
                      <img
                        src={tuteur.avatar}
                        alt={`${tuteur.prenom} ${tuteur.nom}`}
                        className="h-12 w-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="h-12 w-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-semibold">
                          {obtenirInitiales(tuteur.prenom, tuteur.nom)}
                        </span>
                      </div>
                    )}
                    {tuteur.disponible && (
                      <div className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 rounded-full border-2 border-white"></div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="font-semibold text-gray-900">
                        {tuteur.prenom} {tuteur.nom}
                      </h3>
                      {tuteur.verifie && (
                        <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs">✓</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center space-x-1 mt-1">
                      <div className="flex items-center">
                        {Array.from({ length: 5 }, (_, i) => (
                          <Star
                            key={i}
                            size={14}
                            className={i < Math.floor(tuteur.evaluationMoyenne) 
                              ? 'text-yellow-400 fill-current' 
                              : 'text-gray-300'
                            }
                          />
                        ))}
                      </div>
                      <span className="text-sm text-gray-600">
                        {tuteur.evaluationMoyenne} ({tuteur.nombreEvaluations})
                      </span>
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={() => basculerFavori(tuteur.id)}
                  className={`p-2 rounded-full transition-colors ${
                    tuteursFavoris.includes(tuteur.id)
                      ? 'text-red-500 bg-red-50'
                      : 'text-gray-400 hover:text-red-500 hover:bg-red-50'
                  }`}
                >
                  <Heart size={18} fill={tuteursFavoris.includes(tuteur.id) ? 'currentColor' : 'none'} />
                </button>
              </div>

              {/* Spécialités */}
              <div className="mb-4">
                <div className="flex flex-wrap gap-2">
                  {tuteur.specialites.map((specialite, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                    >
                      {specialite}
                    </span>
                  ))}
                </div>
              </div>

              {/* Présentation */}
              <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                {tuteur.presentation}
              </p>

              {/* Informations détaillées */}
              <div className="space-y-2 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-1 text-gray-600">
                    <DollarSign size={14} />
                    <span>Tarif</span>
                  </div>
                  <span className="font-semibold text-blue-600">
                    {formaterTarif(tuteur.tarifHoraire)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-1 text-gray-600">
                    <Users size={14} />
                    <span>Sessions</span>
                  </div>
                  <span className="text-gray-900">{tuteur.nombreSessionsTotal}</span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-1 text-gray-600">
                    <MapPin size={14} />
                    <span>Localisation</span>
                  </div>
                  <span className="text-gray-900">{tuteur.localisation}</span>
                </div>

                {tuteur.prochainCreneau && (
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-1 text-gray-600">
                      <Clock size={14} />
                      <span>Prochain créneau</span>
                    </div>
                    <span className="text-green-600 font-medium">
                      {tuteur.prochainCreneau.toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                )}
              </div>

              {/* Niveaux acceptés */}
              <div className="mb-4">
                <p className="text-xs text-gray-500 mb-1">Niveaux acceptés:</p>
                <div className="flex flex-wrap gap-1">
                  {tuteur.niveauxAcceptes.map((niveau, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                    >
                      {niveau}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex space-x-2">
                <button className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  <Video size={16} />
                  <span>Réserver</span>
                </button>
                <button className="flex items-center justify-center px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                  <MessageSquare size={16} />
                </button>
                <button className="flex items-center justify-center px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                  <User size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Message si aucun tuteur trouvé */}
      {tuteursAffiches.length === 0 && (
        <div className="text-center py-12">
          <Search size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun tuteur trouvé</h3>
          <p className="text-gray-500 mb-4">
            Essayez de modifier vos critères de recherche ou vos filtres.
          </p>
          <button
            onClick={reinitialiserFiltres}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Réinitialiser les filtres
          </button>
        </div>
      )}
    </div>
  );
};

export default RechercheTuteurs;