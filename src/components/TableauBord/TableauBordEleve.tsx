import React from 'react';
import { Calendar, BookOpen, Star, Clock, Search, TrendingUp } from 'lucide-react';
import { utiliserAuthentification } from '../../contexts/ContexteAuthentification';
import { Eleve } from '../../types';

const TableauBordEleve: React.FC = () => {
  const { utilisateurConnecte } = utiliserAuthentification();
  const eleve = utilisateurConnecte as Eleve;

  // Données simulées
  const statistiques = {
    sessionsTotal: 24,
    heuresApprentissage: 48,
    matieresFavorites: ['Mathématiques', 'Physique'],
    prochaineSession: {
      tuteur: 'Aminata Diop',
      matiere: 'Mathématiques',
      date: 'Aujourd\'hui',
      heure: '16:00',
      duree: '1h30'
    },
    sessionsRecentes: [
      { tuteur: 'Aminata Diop', matiere: 'Mathématiques', date: '2024-01-14', note: 4.8, progression: 85 },
      { tuteur: 'Omar Fall', matiere: 'Physique', date: '2024-01-12', note: 4.5, progression: 78 },
      { tuteur: 'Fatou Kane', matiere: 'Chimie', date: '2024-01-10', note: 4.9, progression: 92 }
    ],
    tuteursRecommandes: [
      { nom: 'Ibrahima Sarr', matiere: 'Mathématiques', note: 4.9, prix: '5000 CFA/h', photo: null },
      { nom: 'Mariem Cissé', matiere: 'Français', note: 4.7, prix: '4500 CFA/h', photo: null },
      { nom: 'Cheikh Sy', matiere: 'Anglais', note: 4.8, prix: '5500 CFA/h', photo: null }
    ]
  };

  const CarteStatistique = ({ titre, valeur, icone: Icone, couleur, sousTexte }: any) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{titre}</p>
          <p className={`text-2xl font-bold ${couleur}`}>{valeur}</p>
          {sousTexte && <p className="text-xs text-gray-500 mt-1">{sousTexte}</p>}
        </div>
        <div className={`p-3 rounded-full ${couleur === 'text-blue-600' ? 'bg-blue-50' : 
          couleur === 'text-green-600' ? 'bg-green-50' : 
          couleur === 'text-orange-600' ? 'bg-orange-50' : 'bg-purple-50'}`}>
          <Icone size={24} className={couleur} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Message de bienvenue */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-100 rounded-xl p-6 border border-green-200">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Salut {eleve?.prenom} ! 🎓
        </h1>
        <p className="text-gray-600">
          Continuez votre parcours d'apprentissage. Vous avez une session de {statistiques.prochaineSession.matiere} programmée aujourd'hui !
        </p>
      </div>

      {/* Statistiques principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <CarteStatistique
          titre="Sessions Totales"
          valeur={statistiques.sessionsTotal}
          icone={BookOpen}
          couleur="text-blue-600"
        />
        <CarteStatistique
          titre="Heures d'Apprentissage"
          valeur={`${statistiques.heuresApprentissage}h`}
          icone={Clock}
          couleur="text-green-600"
        />
        <CarteStatistique
          titre="Matières Favorites"
          valeur={statistiques.matieresFavorites.length}
          icone={Star}
          couleur="text-orange-600"
          sousTexte={statistiques.matieresFavorites.join(', ')}
        />
        <CarteStatistique
          titre="Progression Moyenne"
          valeur="85%"
          icone={TrendingUp}
          couleur="text-purple-600"
          sousTexte="En amélioration !"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Prochaine session */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Calendar className="mr-2 text-blue-600" size={20} />
              Prochaine Session
            </h3>
          </div>
          
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold text-gray-900">{statistiques.prochaineSession.tuteur}</p>
                <p className="text-sm text-gray-600">{statistiques.prochaineSession.matiere}</p>
                <p className="text-sm font-medium text-blue-600">
                  {statistiques.prochaineSession.date} - {statistiques.prochaineSession.heure}
                </p>
                <p className="text-xs text-gray-500">{statistiques.prochaineSession.duree}</p>
              </div>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                Rejoindre
              </button>
            </div>
          </div>
        </div>

        {/* Progression récente */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <TrendingUp className="mr-2 text-green-600" size={20} />
            Progression Récente
          </h3>
          
          <div className="space-y-4">
            {statistiques.sessionsRecentes.map((session, index) => (
              <div key={index} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-medium text-gray-900">{session.tuteur}</p>
                    <p className="text-sm text-gray-600">{session.matiere}</p>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Star className="text-yellow-400" size={14} fill="currentColor" />
                    <span className="text-sm">{session.note}</span>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${session.progression}%` }}
                  ></div>
                </div>
                <p className="text-xs text-gray-500 mt-1">{session.progression}% - {session.date}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tuteurs recommandés */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Search className="mr-2 text-orange-600" size={20} />
            Tuteurs Recommandés
          </h3>
          <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
            Voir Plus
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {statistiques.tuteursRecommandes.map((tuteur, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-center space-x-3 mb-3">
                <div className="h-12 w-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-semibold">
                    {tuteur.nom.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{tuteur.nom}</p>
                  <p className="text-sm text-gray-600">{tuteur.matiere}</p>
                </div>
              </div>
              
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-1">
                  <Star className="text-yellow-400" size={16} fill="currentColor" />
                  <span className="text-sm font-medium">{tuteur.note}</span>
                </div>
                <span className="text-sm font-semibold text-blue-600">{tuteur.prix}</span>
              </div>
              
              <button className="w-full px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                Réserver une Session
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Actions rapides */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions Rapides</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="flex items-center space-x-3 p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Search className="text-blue-600" size={24} />
            <div className="text-left">
              <p className="font-medium text-gray-900">Trouver un Tuteur</p>
              <p className="text-sm text-gray-600">Parcourir les tuteurs disponibles</p>
            </div>
          </button>
          
          <button className="flex items-center space-x-3 p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Calendar className="text-green-600" size={24} />
            <div className="text-left">
              <p className="font-medium text-gray-900">Mon Planning</p>
              <p className="text-sm text-gray-600">Voir mes sessions</p>
            </div>
          </button>
          
          <button className="flex items-center space-x-3 p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <BookOpen className="text-orange-600" size={24} />
            <div className="text-left">
              <p className="font-medium text-gray-900">Mes Cours</p>
              <p className="text-sm text-gray-600">Accéder aux ressources</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default TableauBordEleve;