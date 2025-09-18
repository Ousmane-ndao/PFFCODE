import React, { useState } from 'react';
import { Calendar, Clock, Users, MapPin, Video, Filter, Search, Eye, Edit, Trash2, Star } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { utiliserAuthentification } from '../../contexts/ContexteAuthentification';

interface Session {
  id: string;
  titre: string;
  tuteur: string;
  eleve: string;
  matiere: string;
  dateHeure: Date;
  duree: number;
  statut: 'programmee' | 'en_cours' | 'terminee' | 'annulee';
  prix: number;
  lienVideo?: string;
  evaluation?: number;
  notes?: string;
}

const VoirToutesSessions: React.FC = () => {
  const { utilisateurConnecte } = utiliserAuthentification();
  const [recherche, setRecherche] = useState('');
  const [filtreStatut, setFiltreStatut] = useState('tous');
  const [filtreMatiere, setFiltreMatiere] = useState('tous');
  const [triPar, setTriPar] = useState('date');
  const [sessionSelectionnee, setSessionSelectionnee] = useState<Session | null>(null);
  const [modalDetails, setModalDetails] = useState(false);

  // Données simulées des sessions
  const [sessions] = useState<Session[]>([
    {
      id: '1',
      titre: 'Algèbre Linéaire Avancée',
      tuteur: 'Aminata Diop',
      eleve: 'Moussa Kane',
      matiere: 'Mathématiques',
      dateHeure: new Date(2024, 0, 20, 14, 0),
      duree: 90,
      statut: 'programmee',
      prix: 7500,
      lienVideo: 'https://meet.kaydiague.sn/room/123'
    },
    {
      id: '2',
      titre: 'Mécanique Quantique',
      tuteur: 'Omar Fall',
      eleve: 'Fatou Sall',
      matiere: 'Physique',
      dateHeure: new Date(2024, 0, 18, 16, 30),
      duree: 120,
      statut: 'terminee',
      prix: 9000,
      evaluation: 4.8,
      notes: 'Excellente session, l\'élève a bien compris les concepts de base.'
    },
    {
      id: '3',
      titre: 'Grammaire Française',
      tuteur: 'Mariem Cissé',
      eleve: 'Ibrahima Sarr',
      matiere: 'Français',
      dateHeure: new Date(2024, 0, 15, 10, 0),
      duree: 60,
      statut: 'terminee',
      prix: 5000,
      evaluation: 4.5,
      notes: 'Bonne progression en orthographe et conjugaison.'
    },
    {
      id: '4',
      titre: 'Chimie Organique',
      tuteur: 'Cheikh Sy',
      eleve: 'Aïsha Ndiaye',
      matiere: 'Chimie',
      dateHeure: new Date(2024, 0, 22, 9, 0),
      duree: 90,
      statut: 'programmee',
      prix: 6500
    },
    {
      id: '5',
      titre: 'Conversation Anglaise',
      tuteur: 'Sarah Johnson',
      eleve: 'Mamadou Diallo',
      matiere: 'Anglais',
      dateHeure: new Date(2024, 0, 12, 15, 0),
      duree: 60,
      statut: 'annulee',
      prix: 4500
    },
    {
      id: '6',
      titre: 'Analyse Mathématique',
      tuteur: 'Aminata Diop',
      eleve: 'Khadija Ba',
      matiere: 'Mathématiques',
      dateHeure: new Date(2024, 0, 25, 11, 0),
      duree: 120,
      statut: 'programmee',
      prix: 8000,
      lienVideo: 'https://meet.kaydiague.sn/room/456'
    }
  ]);

  const matieres = ['Mathématiques', 'Physique', 'Chimie', 'Français', 'Anglais'];

  const obtenirCouleurStatut = (statut: string) => {
    switch (statut) {
      case 'programmee': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'en_cours': return 'bg-green-100 text-green-800 border-green-200';
      case 'terminee': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'annulee': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const obtenirIconeStatut = (statut: string) => {
    switch (statut) {
      case 'programmee': return <Calendar size={16} className="text-blue-600" />;
      case 'en_cours': return <Clock size={16} className="text-green-600" />;
      case 'terminee': return <Users size={16} className="text-gray-600" />;
      case 'annulee': return <Trash2 size={16} className="text-red-600" />;
      default: return <Calendar size={16} className="text-gray-600" />;
    }
  };

  const sessionsFiltrees = sessions
    .filter(session => {
      const correspondRecherche = session.titre.toLowerCase().includes(recherche.toLowerCase()) ||
                                 session.tuteur.toLowerCase().includes(recherche.toLowerCase()) ||
                                 session.eleve.toLowerCase().includes(recherche.toLowerCase()) ||
                                 session.matiere.toLowerCase().includes(recherche.toLowerCase());
      
      const correspondStatut = filtreStatut === 'tous' || session.statut === filtreStatut;
      const correspondMatiere = filtreMatiere === 'tous' || session.matiere === filtreMatiere;
      
      return correspondRecherche && correspondStatut && correspondMatiere;
    })
    .sort((a, b) => {
      switch (triPar) {
        case 'date':
          return b.dateHeure.getTime() - a.dateHeure.getTime();
        case 'prix':
          return b.prix - a.prix;
        case 'matiere':
          return a.matiere.localeCompare(b.matiere);
        case 'statut':
          return a.statut.localeCompare(b.statut);
        default:
          return 0;
      }
    });

  const ouvrirModalDetails = (session: Session) => {
    setSessionSelectionnee(session);
    setModalDetails(true);
  };

  const statistiques = {
    total: sessions.length,
    programmees: sessions.filter(s => s.statut === 'programmee').length,
    terminees: sessions.filter(s => s.statut === 'terminee').length,
    annulees: sessions.filter(s => s.statut === 'annulee').length,
    revenusTotal: sessions.filter(s => s.statut === 'terminee').reduce((sum, s) => sum + s.prix, 0)
  };

  return (
    <div className="space-y-6">
      {/* En-tête avec statistiques */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <Calendar className="mr-3 text-blue-600" size={28} />
              Toutes les Sessions
            </h2>
            <p className="text-gray-600 mt-1">
              Vue d'ensemble de toutes vos sessions de cours
            </p>
          </div>
        </div>

        {/* Statistiques rapides */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-2xl font-bold text-gray-900">{statistiques.total}</p>
            <p className="text-sm text-gray-600">Total</p>
          </div>
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <p className="text-2xl font-bold text-blue-600">{statistiques.programmees}</p>
            <p className="text-sm text-blue-600">Programmées</p>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <p className="text-2xl font-bold text-green-600">{statistiques.terminees}</p>
            <p className="text-sm text-green-600">Terminées</p>
          </div>
          <div className="text-center p-4 bg-red-50 rounded-lg">
            <p className="text-2xl font-bold text-red-600">{statistiques.annulees}</p>
            <p className="text-sm text-red-600">Annulées</p>
          </div>
          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <p className="text-2xl font-bold text-orange-600">{(statistiques.revenusTotal / 1000).toFixed(0)}k</p>
            <p className="text-sm text-orange-600">Revenus CFA</p>
          </div>
        </div>
      </div>

      {/* Filtres et recherche */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Recherche */}
          <div className="lg:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Rechercher une session..."
              />
            </div>
          </div>

          {/* Filtre par statut */}
          <div>
            <select
              value={filtreStatut}
              onChange={(e) => setFiltreStatut(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="tous">Tous les statuts</option>
              <option value="programmee">Programmées</option>
              <option value="en_cours">En cours</option>
              <option value="terminee">Terminées</option>
              <option value="annulee">Annulées</option>
            </select>
          </div>

          {/* Filtre par matière */}
          <div>
            <select
              value={filtreMatiere}
              onChange={(e) => setFiltreMatiere(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="tous">Toutes les matières</option>
              {matieres.map(matiere => (
                <option key={matiere} value={matiere}>{matiere}</option>
              ))}
            </select>
          </div>

          {/* Tri */}
          <div>
            <select
              value={triPar}
              onChange={(e) => setTriPar(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="date">Trier par date</option>
              <option value="prix">Trier par prix</option>
              <option value="matiere">Trier par matière</option>
              <option value="statut">Trier par statut</option>
            </select>
          </div>
        </div>
      </div>

      {/* Liste des sessions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Sessions ({sessionsFiltrees.length})
          </h3>
        </div>
        
        <div className="divide-y divide-gray-200">
          {sessionsFiltrees.map((session) => (
            <div key={session.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <h4 className="text-lg font-semibold text-gray-900">{session.titre}</h4>
                    <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium border ${obtenirCouleurStatut(session.statut)}`}>
                      {obtenirIconeStatut(session.statut)}
                      <span className="ml-1 capitalize">{session.statut.replace('_', ' ')}</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                    <div className="flex items-center">
                      <Users size={16} className="mr-2" />
                      <span>
                        {utilisateurConnecte?.role === 'tuteur' 
                          ? `Élève: ${session.eleve}` 
                          : `Tuteur: ${session.tuteur}`
                        }
                      </span>
                    </div>
                    <div className="flex items-center">
                      <Clock size={16} className="mr-2" />
                      <span>{format(session.dateHeure, 'dd/MM/yyyy HH:mm', { locale: fr })}</span>
                    </div>
                    <div className="flex items-center">
                      <MapPin size={16} className="mr-2" />
                      <span>{session.matiere} • {session.duree}min</span>
                    </div>
                    <div className="flex items-center">
                      <span className="font-semibold text-blue-600">{session.prix.toLocaleString()} CFA</span>
                    </div>
                  </div>

                  {session.evaluation && (
                    <div className="flex items-center space-x-2 mb-2">
                      <div className="flex items-center">
                        <Star className="text-yellow-400" size={16} fill="currentColor" />
                        <span className="text-sm font-medium ml-1">{session.evaluation}/5</span>
                      </div>
                      {session.notes && (
                        <span className="text-sm text-gray-500">• {session.notes}</span>
                      )}
                    </div>
                  )}
                </div>
                
                <div className="flex items-center space-x-2 ml-4">
                  {session.lienVideo && session.statut === 'programmee' && (
                    <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                      <Video size={20} />
                    </button>
                  )}
                  <button
                    onClick={() => ouvrirModalDetails(session)}
                    className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <Eye size={20} />
                  </button>
                  {utilisateurConnecte?.role === 'tuteur' && session.statut === 'programmee' && (
                    <>
                      <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Edit size={20} />
                      </button>
                      <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 size={20} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {sessionsFiltrees.length === 0 && (
          <div className="text-center py-12">
            <Calendar size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 text-lg">Aucune session trouvée</p>
            <p className="text-gray-400 text-sm">Essayez de modifier vos filtres de recherche</p>
          </div>
        )}
      </div>

      {/* Modal détails de session */}
      {modalDetails && sessionSelectionnee && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">
                Détails de la Session
              </h3>
              <button
                onClick={() => setModalDetails(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">
                  {sessionSelectionnee.titre}
                </h4>
                <div className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium border ${obtenirCouleurStatut(sessionSelectionnee.statut)}`}>
                  {obtenirIconeStatut(sessionSelectionnee.statut)}
                  <span className="ml-1 capitalize">{sessionSelectionnee.statut.replace('_', ' ')}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Informations générales</h5>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tuteur:</span>
                      <span className="font-medium">{sessionSelectionnee.tuteur}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Élève:</span>
                      <span className="font-medium">{sessionSelectionnee.eleve}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Matière:</span>
                      <span className="font-medium">{sessionSelectionnee.matiere}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Durée:</span>
                      <span className="font-medium">{sessionSelectionnee.duree} minutes</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Prix:</span>
                      <span className="font-medium text-blue-600">{sessionSelectionnee.prix.toLocaleString()} CFA</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Planning</h5>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Date:</span>
                      <span className="font-medium">{format(sessionSelectionnee.dateHeure, 'dd MMMM yyyy', { locale: fr })}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Heure:</span>
                      <span className="font-medium">{format(sessionSelectionnee.dateHeure, 'HH:mm', { locale: fr })}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Fin prévue:</span>
                      <span className="font-medium">
                        {format(new Date(sessionSelectionnee.dateHeure.getTime() + sessionSelectionnee.duree * 60000), 'HH:mm', { locale: fr })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {sessionSelectionnee.evaluation && (
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Évaluation</h5>
                  <div className="flex items-center space-x-2 mb-2">
                    <div className="flex items-center">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={16}
                          className={star <= sessionSelectionnee.evaluation! ? 'text-yellow-400 fill-current' : 'text-gray-300'}
                        />
                      ))}
                    </div>
                    <span className="font-medium">{sessionSelectionnee.evaluation}/5</span>
                  </div>
                  {sessionSelectionnee.notes && (
                    <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                      {sessionSelectionnee.notes}
                    </p>
                  )}
                </div>
              )}

              {sessionSelectionnee.lienVideo && sessionSelectionnee.statut === 'programmee' && (
                <div>
                  <h5 className="font-medium text-gray-900 mb-2">Accès à la session</h5>
                  <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                    <Video size={20} />
                    <span>Rejoindre la session</span>
                  </button>
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setModalDetails(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Fermer
              </button>
              {utilisateurConnecte?.role === 'tuteur' && sessionSelectionnee.statut === 'programmee' && (
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  Modifier
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VoirToutesSessions;