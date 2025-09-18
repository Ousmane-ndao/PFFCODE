import React from 'react';
import { Calendar, Users, BookOpen, TrendingUp, Clock, Star, DollarSign, MessageSquare } from 'lucide-react';
import { utiliserAuthentification } from '../../contexts/ContexteAuthentification';
import { Tuteur } from '../../types';

const TableauBordTuteur: React.FC = () => {
  const { utilisateurConnecte } = utiliserAuthentification();
  const tuteur = utilisateurConnecte as Tuteur;

  // Données simulées pour les statistiques
  const statistiques = {
    sessionsAujourdhui: 3,
    elevesActifs: 12,
    revenusMois: 85000,
    evaluationMoyenne: tuteur?.evaluationMoyenne || 4.8,
    prochaineSession: {
      eleve: 'Fatou Sall',
      matiere: 'Mathématiques',
      heure: '14:00',
      duree: '1h30'
    },
    sessionsRecentes: [
      { eleve: 'Moussa Diagne', matiere: 'Physique', date: '2024-01-15', note: 5 },
      { eleve: 'Aïsha Ndiaye', matiere: 'Mathématiques', date: '2024-01-14', note: 4.5 },
      { eleve: 'Ibrahima Kane', matiere: 'Chimie', date: '2024-01-13', note: 4.8 }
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
      <div className="bg-gradient-to-r from-blue-50 to-indigo-100 rounded-xl p-6 border border-blue-200">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Bonjour {tuteur?.prenom} ! 👋
        </h1>
        <p className="text-gray-600">
          Vous avez {statistiques.sessionsAujourdhui} sessions programmées aujourd'hui. 
          Bonne journée d'enseignement !
        </p>
      </div>

      {/* Statistiques principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <CarteStatistique
          titre="Sessions Aujourd'hui"
          valeur={statistiques.sessionsAujourdhui}
          icone={Calendar}
          couleur="text-blue-600"
        />
        <CarteStatistique
          titre="Élèves Actifs"
          valeur={statistiques.elevesActifs}
          icone={Users}
          couleur="text-green-600"
        />
        <CarteStatistique
          titre="Revenus ce Mois"
          valeur={`${(statistiques.revenusMois / 1000).toFixed(0)}k CFA`}
          icone={DollarSign}
          couleur="text-orange-600"
          sousTexte="+12% vs mois dernier"
        />
        <CarteStatistique
          titre="Évaluation Moyenne"
          valeur={`${statistiques.evaluationMoyenne}/5`}
          icone={Star}
          couleur="text-purple-600"
          sousTexte={`${tuteur?.nombreEvaluations} avis`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Prochaine session */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Clock className="mr-2 text-blue-600" size={20} />
              Prochaine Session
            </h3>
          </div>
          
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-semibold text-gray-900">{statistiques.prochaineSession.eleve}</p>
                <p className="text-sm text-gray-600">{statistiques.prochaineSession.matiere}</p>
                <p className="text-sm font-medium text-blue-600">
                  {statistiques.prochaineSession.heure} - {statistiques.prochaineSession.duree}
                </p>
              </div>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                Rejoindre
              </button>
            </div>
          </div>
        </div>

        {/* Sessions récentes */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <BookOpen className="mr-2 text-green-600" size={20} />
            Sessions Récentes
          </h3>
          
          <div className="space-y-3">
            {statistiques.sessionsRecentes.map((session, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{session.eleve}</p>
                  <p className="text-sm text-gray-600">{session.matiere}</p>
                  <p className="text-xs text-gray-500">{session.date}</p>
                </div>
                <div className="flex items-center space-x-1">
                  <Star className="text-yellow-400" size={16} fill="currentColor" />
                  <span className="text-sm font-medium">{session.note}</span>
                </div>
              </div>
            ))}
          </div>
          
          <button className="w-full mt-4 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
            Voir Toutes les Sessions
          </button>
        </div>
      </div>

      {/* Actions rapides */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions Rapides</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="flex items-center space-x-3 p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Calendar className="text-blue-600" size={24} />
            <div className="text-left">
              <p className="font-medium text-gray-900">Programmer une Session</p>
              <p className="text-sm text-gray-600">Ajouter un nouveau cours</p>
            </div>
          </button>
          
          <button className="flex items-center space-x-3 p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <MessageSquare className="text-green-600" size={24} />
            <div className="text-left">
              <p className="font-medium text-gray-900">Messages</p>
              <p className="text-sm text-gray-600">Contacter vos élèves</p>
            </div>
          </button>
          
          <button className="flex items-center space-x-3 p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <TrendingUp className="text-orange-600" size={24} />
            <div className="text-left">
              <p className="font-medium text-gray-900">Statistiques</p>
              <p className="text-sm text-gray-600">Voir vos performances</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default TableauBordTuteur;