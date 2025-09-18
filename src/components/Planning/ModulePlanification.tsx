import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Plus, Filter, Search, MapPin, Video, Users } from 'lucide-react';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, addWeeks, subWeeks } from 'date-fns';
import { fr } from 'date-fns/locale';
import { utiliserAuthentification } from '../../contexts/ContexteAuthentification';

interface SessionCours {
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
}

const ModulePlanification: React.FC = () => {
  const { utilisateurConnecte } = utiliserAuthentification();
  const [dateActuelle, setDateActuelle] = useState(new Date());
  const [vueCalendrier, setVueCalendrier] = useState<'semaine' | 'mois'>('semaine');
  const [filtreStatut, setFiltreStatut] = useState<string>('tous');
  const [recherche, setRecherche] = useState('');
  const [modalNouvelleSession, setModalNouvelleSession] = useState(false);

  // Données simulées des sessions
  const [sessions, setSessions] = useState<SessionCours[]>([
    {
      id: '1',
      titre: 'Algèbre Linéaire',
      tuteur: 'Aminata Diop',
      eleve: 'Moussa Kane',
      matiere: 'Mathématiques',
      dateHeure: new Date(2024, 0, 16, 14, 0),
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
      dateHeure: new Date(2024, 0, 16, 16, 30),
      duree: 120,
      statut: 'programmee',
      prix: 9000
    },
    {
      id: '3',
      titre: 'Grammaire Française',
      tuteur: 'Mariem Cissé',
      eleve: 'Ibrahima Sarr',
      matiere: 'Français',
      dateHeure: new Date(2024, 0, 17, 10, 0),
      duree: 60,
      statut: 'terminee',
      prix: 5000
    }
  ]);

  const [nouvelleSession, setNouvelleSession] = useState({
    titre: '',
    eleve: '',
    matiere: '',
    date: '',
    heure: '',
    duree: 60,
    prix: 0
  });

  const joursDebutSemaine = startOfWeek(dateActuelle, { weekStartsOn: 1 });
  const joursFinSemaine = endOfWeek(dateActuelle, { weekStartsOn: 1 });
  const joursSemaine = eachDayOfInterval({ start: joursDebutSemaine, end: joursFinSemaine });

  const obtenirSessionsJour = (jour: Date) => {
    return sessions.filter(session => isSameDay(session.dateHeure, jour));
  };

  const obtenirCouleurStatut = (statut: string) => {
    switch (statut) {
      case 'programmee': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'en_cours': return 'bg-green-100 text-green-800 border-green-200';
      case 'terminee': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'annulee': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const gererCreationSession = () => {
    const nouvelleSessionComplete: SessionCours = {
      id: Date.now().toString(),
      titre: nouvelleSession.titre,
      tuteur: utilisateurConnecte?.role === 'tuteur' ? `${utilisateurConnecte.prenom} ${utilisateurConnecte.nom}` : 'Tuteur',
      eleve: nouvelleSession.eleve,
      matiere: nouvelleSession.matiere,
      dateHeure: new Date(`${nouvelleSession.date}T${nouvelleSession.heure}`),
      duree: nouvelleSession.duree,
      statut: 'programmee',
      prix: nouvelleSession.prix
    };

    setSessions([...sessions, nouvelleSessionComplete]);
    setModalNouvelleSession(false);
    setNouvelleSession({
      titre: '',
      eleve: '',
      matiere: '',
      date: '',
      heure: '',
      duree: 60,
      prix: 0
    });
  };

  const sessionsFiltrees = sessions.filter(session => {
    const correspondRecherche = session.titre.toLowerCase().includes(recherche.toLowerCase()) ||
                               session.eleve.toLowerCase().includes(recherche.toLowerCase()) ||
                               session.matiere.toLowerCase().includes(recherche.toLowerCase());
    
    const correspondStatut = filtreStatut === 'tous' || session.statut === filtreStatut;
    
    return correspondRecherche && correspondStatut;
  });

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <Calendar className="mr-3 text-blue-600" size={28} />
              Planning des Sessions
            </h2>
            <p className="text-gray-600 mt-1">
              Gérez vos sessions de cours et votre emploi du temps
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setModalNouvelleSession(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus size={20} />
              <span>Nouvelle Session</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filtres et recherche */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
          {/* Recherche */}
          <div className="flex-1">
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
          <div className="flex items-center space-x-2">
            <Filter className="text-gray-400" size={20} />
            <select
              value={filtreStatut}
              onChange={(e) => setFiltreStatut(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="tous">Tous les statuts</option>
              <option value="programmee">Programmées</option>
              <option value="en_cours">En cours</option>
              <option value="terminee">Terminées</option>
              <option value="annulee">Annulées</option>
            </select>
          </div>

          {/* Sélecteur de vue */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setVueCalendrier('semaine')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                vueCalendrier === 'semaine' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Semaine
            </button>
            <button
              onClick={() => setVueCalendrier('mois')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                vueCalendrier === 'mois' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Mois
            </button>
          </div>
        </div>
      </div>

      {/* Navigation du calendrier */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => setDateActuelle(subWeeks(dateActuelle, 1))}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            ←
          </button>
          
          <h3 className="text-lg font-semibold text-gray-900">
            {format(joursDebutSemaine, 'd MMMM', { locale: fr })} - {format(joursFinSemaine, 'd MMMM yyyy', { locale: fr })}
          </h3>
          
          <button
            onClick={() => setDateActuelle(addWeeks(dateActuelle, 1))}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            →
          </button>
        </div>

        {/* Vue semaine */}
        {vueCalendrier === 'semaine' && (
          <div className="grid grid-cols-7 gap-4">
            {joursSemaine.map((jour, index) => (
              <div key={index} className="min-h-[200px]">
                <div className="text-center mb-3">
                  <p className="text-sm font-medium text-gray-600">
                    {format(jour, 'EEEE', { locale: fr })}
                  </p>
                  <p className="text-lg font-semibold text-gray-900">
                    {format(jour, 'd')}
                  </p>
                </div>
                
                <div className="space-y-2">
                  {obtenirSessionsJour(jour).map((session) => (
                    <div
                      key={session.id}
                      className={`p-3 rounded-lg border cursor-pointer hover:shadow-md transition-shadow ${obtenirCouleurStatut(session.statut)}`}
                    >
                      <p className="font-medium text-sm">{session.titre}</p>
                      <p className="text-xs opacity-75">
                        {format(session.dateHeure, 'HH:mm')} - {session.duree}min
                      </p>
                      <p className="text-xs opacity-75">{session.matiere}</p>
                      {session.lienVideo && (
                        <div className="flex items-center mt-1">
                          <Video size={12} className="mr-1" />
                          <span className="text-xs">Vidéo</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Liste des sessions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Sessions à Venir ({sessionsFiltrees.length})
        </h3>
        
        <div className="space-y-4">
          {sessionsFiltrees.map((session) => (
            <div key={session.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h4 className="font-semibold text-gray-900">{session.titre}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${obtenirCouleurStatut(session.statut)}`}>
                      {session.statut}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm text-gray-600">
                    <div className="flex items-center">
                      <Users size={16} className="mr-2" />
                      <span>{utilisateurConnecte?.role === 'tuteur' ? session.eleve : session.tuteur}</span>
                    </div>
                    <div className="flex items-center">
                      <Clock size={16} className="mr-2" />
                      <span>{format(session.dateHeure, 'dd/MM/yyyy HH:mm')}</span>
                    </div>
                    <div className="flex items-center">
                      <MapPin size={16} className="mr-2" />
                      <span>{session.matiere}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="font-medium">{session.prix.toLocaleString()} CFA</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {session.lienVideo && (
                    <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                      <Video size={20} />
                    </button>
                  )}
                  <button className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors">
                    Modifier
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal nouvelle session */}
      {modalNouvelleSession && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Programmer une Nouvelle Session
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Titre de la session
                </label>
                <input
                  type="text"
                  value={nouvelleSession.titre}
                  onChange={(e) => setNouvelleSession({...nouvelleSession, titre: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: Algèbre linéaire"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {utilisateurConnecte?.role === 'tuteur' ? 'Élève' : 'Tuteur'}
                </label>
                <input
                  type="text"
                  value={nouvelleSession.eleve}
                  onChange={(e) => setNouvelleSession({...nouvelleSession, eleve: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Nom de l'élève"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Matière
                </label>
                <select
                  value={nouvelleSession.matiere}
                  onChange={(e) => setNouvelleSession({...nouvelleSession, matiere: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Sélectionner une matière</option>
                  <option value="Mathématiques">Mathématiques</option>
                  <option value="Physique">Physique</option>
                  <option value="Chimie">Chimie</option>
                  <option value="Français">Français</option>
                  <option value="Anglais">Anglais</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={nouvelleSession.date}
                    onChange={(e) => setNouvelleSession({...nouvelleSession, date: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Heure
                  </label>
                  <input
                    type="time"
                    value={nouvelleSession.heure}
                    onChange={(e) => setNouvelleSession({...nouvelleSession, heure: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Durée (minutes)
                  </label>
                  <select
                    value={nouvelleSession.duree}
                    onChange={(e) => setNouvelleSession({...nouvelleSession, duree: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value={60}>60 minutes</option>
                    <option value={90}>90 minutes</option>
                    <option value={120}>120 minutes</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Prix (CFA)
                  </label>
                  <input
                    type="number"
                    value={nouvelleSession.prix}
                    onChange={(e) => setNouvelleSession({...nouvelleSession, prix: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="5000"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setModalNouvelleSession(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={gererCreationSession}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Programmer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModulePlanification;