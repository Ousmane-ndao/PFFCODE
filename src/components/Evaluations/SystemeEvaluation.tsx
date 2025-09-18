import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, ThumbsUp, Filter, Search, Calendar, User } from 'lucide-react';

interface Evaluation {
  id: string;
  eleve_nom: string;
  tuteur_nom: string;
  matiere: string;
  note_globale: number;
  note_pedagogie: number;
  note_ponctualite: number;
  note_clarte: number;
  note_patience: number;
  commentaire: string;
  date_evaluation: string;
  recommande: boolean;
  session_type: 'individuel' | 'groupe';
}

const SystemeEvaluation: React.FC = () => {
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [filtreNote, setFiltreNote] = useState<number | null>(null);
  const [filtreMatiere, setFiltreMatiere] = useState<string>('');
  const [rechercheTexte, setRechercheTexte] = useState<string>('');
  const [nouvelleEvaluation, setNouvelleEvaluation] = useState({
    tuteur_id: '',
    note_globale: 5,
    note_pedagogie: 5,
    note_ponctualite: 5,
    note_clarte: 5,
    note_patience: 5,
    commentaire: '',
    recommande: true
  });
  const [afficherFormulaire, setAfficherFormulaire] = useState(false);

  // Données d'exemple
  useEffect(() => {
    const evaluationsExemple: Evaluation[] = [
      {
        id: '1',
        eleve_nom: 'Aminata Diallo',
        tuteur_nom: 'Professeur Ndiaye',
        matiere: 'Mathématiques',
        note_globale: 4.8,
        note_pedagogie: 5,
        note_ponctualite: 4.5,
        note_clarte: 5,
        note_patience: 4.5,
        commentaire: 'Excellent tuteur ! Très pédagogue et patient. Les explications sont claires et adaptées à mon niveau.',
        date_evaluation: '2024-01-15',
        recommande: true,
        session_type: 'individuel'
      },
      {
        id: '2',
        eleve_nom: 'Moussa Ba',
        tuteur_nom: 'Madame Sow',
        matiere: 'Physique-Chimie',
        note_globale: 4.2,
        note_pedagogie: 4,
        note_ponctualite: 4.5,
        note_clarte: 4,
        note_patience: 4.5,
        commentaire: 'Bonne tutrice, mais parfois les explications sont un peu rapides. Sinon très compétente.',
        date_evaluation: '2024-01-10',
        recommande: true,
        session_type: 'groupe'
      },
      {
        id: '3',
        eleve_nom: 'Fatou Sarr',
        tuteur_nom: 'Monsieur Diop',
        matiere: 'Français',
        note_globale: 4.9,
        note_pedagogie: 5,
        note_ponctualite: 5,
        note_clarte: 5,
        note_patience: 4.5,
        commentaire: 'Parfait ! Grâce à lui, j\'ai vraiment progressé en dissertation. Je le recommande vivement.',
        date_evaluation: '2024-01-08',
        recommande: true,
        session_type: 'individuel'
      }
    ];
    setEvaluations(evaluationsExemple);
  }, []);

  const evaluationsFiltrees = evaluations.filter(evaluation => {
    const correspondRecherche = evaluation.tuteur_nom.toLowerCase().includes(rechercheTexte.toLowerCase()) ||
                               evaluation.matiere.toLowerCase().includes(rechercheTexte.toLowerCase()) ||
                               evaluation.commentaire.toLowerCase().includes(rechercheTexte.toLowerCase());
    const correspondNote = filtreNote ? evaluation.note_globale >= filtreNote : true;
    const correspondMatiere = filtreMatiere ? evaluation.matiere === filtreMatiere : true;
    
    return correspondRecherche && correspondNote && correspondMatiere;
  });

  const matieres = [...new Set(evaluations.map(evaluation => evaluation.matiere))];
  const moyenneGlobale = evaluations.length > 0 
    ? (evaluations.reduce((sum, evaluation) => sum + evaluation.note_globale, 0) / evaluations.length).toFixed(1)
    : '0';

  const renderStars = (note: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < Math.floor(note) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ));
  };

  const handleSoumettreEvaluation = (e: React.FormEvent) => {
    e.preventDefault();
    // Ici, vous ajouteriez la logique pour soumettre l'évaluation
    console.log('Nouvelle évaluation:', nouvelleEvaluation);
    setAfficherFormulaire(false);
    // Reset du formulaire
    setNouvelleEvaluation({
      tuteur_id: '',
      note_globale: 5,
      note_pedagogie: 5,
      note_ponctualite: 5,
      note_clarte: 5,
      note_patience: 5,
      commentaire: '',
      recommande: true
    });
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* En-tête */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Système d'Évaluation</h1>
        <p className="text-gray-600">Consultez et gérez les évaluations des tuteurs</p>
      </div>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <Star className="w-8 h-8 text-yellow-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">Note Moyenne</p>
              <p className="text-2xl font-bold text-gray-900">{moyenneGlobale}/5</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <MessageSquare className="w-8 h-8 text-blue-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">Total Évaluations</p>
              <p className="text-2xl font-bold text-gray-900">{evaluations.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <ThumbsUp className="w-8 h-8 text-green-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">Recommandations</p>
              <p className="text-2xl font-bold text-gray-900">
                {evaluations.filter(e => e.recommande).length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <User className="w-8 h-8 text-purple-500 mr-3" />
            <div>
              <p className="text-sm font-medium text-gray-600">Tuteurs Évalués</p>
              <p className="text-2xl font-bold text-gray-900">
                {new Set(evaluations.map(e => e.tuteur_nom)).size}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filtres et recherche */}
      <div className="bg-white p-6 rounded-lg shadow-sm border mb-8">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex-1 min-w-64">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Rechercher par tuteur, matière ou commentaire..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={rechercheTexte}
                onChange={(e) => setRechercheTexte(e.target.value)}
              />
            </div>
          </div>
          <select
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={filtreMatiere}
            onChange={(e) => setFiltreMatiere(e.target.value)}
          >
            <option value="">Toutes les matières</option>
            {matieres.map(matiere => (
              <option key={matiere} value={matiere}>{matiere}</option>
            ))}
          </select>
          <select
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={filtreNote || ''}
            onChange={(e) => setFiltreNote(e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">Toutes les notes</option>
            <option value="4.5">4.5+ étoiles</option>
            <option value="4">4+ étoiles</option>
            <option value="3">3+ étoiles</option>
          </select>
          <button
            onClick={() => setAfficherFormulaire(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Nouvelle Évaluation
          </button>
        </div>
      </div>

      {/* Liste des évaluations */}
      <div className="space-y-6">
        {evaluationsFiltrees.map((evaluation) => (
          <div key={evaluation.id} className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-4 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{evaluation.tuteur_nom}</h3>
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                    {evaluation.matiere}
                  </span>
                  <span className={`px-2 py-1 text-sm rounded-full ${
                    evaluation.session_type === 'individuel' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-purple-100 text-purple-800'
                  }`}>
                    {evaluation.session_type === 'individuel' ? 'Cours individuel' : 'Cours en groupe'}
                  </span>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex">{renderStars(evaluation.note_globale)}</div>
                  <span className="text-sm font-medium text-gray-700">
                    {evaluation.note_globale}/5
                  </span>
                  {evaluation.recommande && (
                    <span className="flex items-center text-green-600 text-sm">
                      <ThumbsUp className="w-4 h-4 mr-1" />
                      Recommandé
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 mb-2">Par {evaluation.eleve_nom}</p>
              </div>
              <div className="text-right">
                <div className="flex items-center text-gray-500 text-sm">
                  <Calendar className="w-4 h-4 mr-1" />
                  {new Date(evaluation.date_evaluation).toLocaleDateString('fr-FR')}
                </div>
              </div>
            </div>

            {/* Notes détaillées */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
              <div className="text-center">
                <p className="text-sm text-gray-600">Pédagogie</p>
                <div className="flex justify-center">{renderStars(evaluation.note_pedagogie)}</div>
                <p className="text-sm font-medium">{evaluation.note_pedagogie}/5</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Ponctualité</p>
                <div className="flex justify-center">{renderStars(evaluation.note_ponctualite)}</div>
                <p className="text-sm font-medium">{evaluation.note_ponctualite}/5</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Clarté</p>
                <div className="flex justify-center">{renderStars(evaluation.note_clarte)}</div>
                <p className="text-sm font-medium">{evaluation.note_clarte}/5</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Patience</p>
                <div className="flex justify-center">{renderStars(evaluation.note_patience)}</div>
                <p className="text-sm font-medium">{evaluation.note_patience}/5</p>
              </div>
            </div>

            {/* Commentaire */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-gray-700 italic">"{evaluation.commentaire}"</p>
            </div>
          </div>
        ))}
      </div>

      {evaluationsFiltrees.length === 0 && (
        <div className="text-center py-12">
          <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune évaluation trouvée</h3>
          <p className="text-gray-500">Essayez de modifier vos filtres de recherche.</p>
        </div>
      )}

      {/* Modal de nouvelle évaluation */}
      {afficherFormulaire && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Nouvelle Évaluation</h2>
            <form onSubmit={handleSoumettreEvaluation} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tuteur
                </label>
                <select
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={nouvelleEvaluation.tuteur_id}
                  onChange={(e) => setNouvelleEvaluation({...nouvelleEvaluation, tuteur_id: e.target.value})}
                >
                  <option value="">Sélectionner un tuteur</option>
                  <option value="1">Professeur Ndiaye</option>
                  <option value="2">Madame Sow</option>
                  <option value="3">Monsieur Diop</option>
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Note Globale
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={nouvelleEvaluation.note_globale}
                    onChange={(e) => setNouvelleEvaluation({...nouvelleEvaluation, note_globale: Number(e.target.value)})}
                  >
                    {[5, 4, 3, 2, 1].map(note => (
                      <option key={note} value={note}>{note} étoile{note > 1 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pédagogie
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={nouvelleEvaluation.note_pedagogie}
                    onChange={(e) => setNouvelleEvaluation({...nouvelleEvaluation, note_pedagogie: Number(e.target.value)})}
                  >
                    {[5, 4, 3, 2, 1].map(note => (
                      <option key={note} value={note}>{note} étoile{note > 1 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ponctualité
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={nouvelleEvaluation.note_ponctualite}
                    onChange={(e) => setNouvelleEvaluation({...nouvelleEvaluation, note_ponctualite: Number(e.target.value)})}
                  >
                    {[5, 4, 3, 2, 1].map(note => (
                      <option key={note} value={note}>{note} étoile{note > 1 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Clarté
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={nouvelleEvaluation.note_clarte}
                    onChange={(e) => setNouvelleEvaluation({...nouvelleEvaluation, note_clarte: Number(e.target.value)})}
                  >
                    {[5, 4, 3, 2, 1].map(note => (
                      <option key={note} value={note}>{note} étoile{note > 1 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Patience
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={nouvelleEvaluation.note_patience}
                  onChange={(e) => setNouvelleEvaluation({...nouvelleEvaluation, note_patience: Number(e.target.value)})}
                >
                  {[5, 4, 3, 2, 1].map(note => (
                    <option key={note} value={note}>{note} étoile{note > 1 ? 's' : ''}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Commentaire
                </label>
                <textarea
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Partagez votre expérience avec ce tuteur..."
                  value={nouvelleEvaluation.commentaire}
                  onChange={(e) => setNouvelleEvaluation({...nouvelleEvaluation, commentaire: e.target.value})}
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="recommande"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  checked={nouvelleEvaluation.recommande}
                  onChange={(e) => setNouvelleEvaluation({...nouvelleEvaluation, recommande: e.target.checked})}
                />
                <label htmlFor="recommande" className="ml-2 block text-sm text-gray-900">
                  Je recommande ce tuteur
                </label>
              </div>

              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => setAfficherFormulaire(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Soumettre l'évaluation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SystemeEvaluation;