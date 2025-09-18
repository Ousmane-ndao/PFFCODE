import React, { useState } from 'react';
import { BookOpen, Plus, Search, Filter, Edit, Trash2, Eye, Upload, Download, Play, FileText, Image, Video } from 'lucide-react';
import { utiliserAuthentification } from '../../contexts/ContexteAuthentification';

interface Cours {
  id: string;
  titre: string;
  matiere: string;
  niveau: string;
  description: string;
  duree: number;
  prix: number;
  statut: 'brouillon' | 'publie' | 'archive';
  nombreEleves: number;
  evaluation: number;
  dateCreation: Date;
  ressources: Ressource[];
}

interface Ressource {
  id: string;
  nom: string;
  type: 'document' | 'video' | 'image' | 'audio';
  taille: string;
  url: string;
  dateAjout: Date;
}

const GestionCours: React.FC = () => {
  const { utilisateurConnecte } = utiliserAuthentification();
  const [recherche, setRecherche] = useState('');
  const [filtreMatiere, setFiltreMatiere] = useState('tous');
  const [filtreStatut, setFiltreStatut] = useState('tous');
  const [modalNouveauCours, setModalNouveauCours] = useState(false);
  const [modalRessources, setModalRessources] = useState<string | null>(null);
  const [coursSelectionne, setCoursSelectionne] = useState<Cours | null>(null);

  // Données simulées
  const [cours, setCours] = useState<Cours[]>([
    {
      id: '1',
      titre: 'Algèbre Linéaire Avancée',
      matiere: 'Mathématiques',
      niveau: 'Université',
      description: 'Cours complet sur l\'algèbre linéaire avec exercices pratiques',
      duree: 120,
      prix: 8000,
      statut: 'publie',
      nombreEleves: 15,
      evaluation: 4.8,
      dateCreation: new Date(2024, 0, 10),
      ressources: [
        { id: '1', nom: 'Cours_Algebre_Ch1.pdf', type: 'document', taille: '2.5 MB', url: '#', dateAjout: new Date() },
        { id: '2', nom: 'Video_Introduction.mp4', type: 'video', taille: '45 MB', url: '#', dateAjout: new Date() }
      ]
    },
    {
      id: '2',
      titre: 'Mécanique Quantique',
      matiere: 'Physique',
      niveau: 'Université',
      description: 'Introduction à la mécanique quantique moderne',
      duree: 90,
      prix: 10000,
      statut: 'publie',
      nombreEleves: 8,
      evaluation: 4.9,
      dateCreation: new Date(2024, 0, 5),
      ressources: [
        { id: '3', nom: 'Equations_Schrodinger.pdf', type: 'document', taille: '1.8 MB', url: '#', dateAjout: new Date() }
      ]
    },
    {
      id: '3',
      titre: 'Grammaire Française',
      matiere: 'Français',
      niveau: 'Lycée',
      description: 'Révision complète de la grammaire française',
      duree: 60,
      prix: 5000,
      statut: 'brouillon',
      nombreEleves: 0,
      evaluation: 0,
      dateCreation: new Date(2024, 0, 15),
      ressources: []
    }
  ]);

  const [nouveauCours, setNouveauCours] = useState({
    titre: '',
    matiere: '',
    niveau: '',
    description: '',
    duree: 60,
    prix: 0
  });

  const matieres = ['Mathématiques', 'Physique', 'Chimie', 'Français', 'Anglais', 'Histoire', 'Géographie'];
  const niveaux = ['Primaire', 'Collège', 'Lycée', 'Université'];

  const obtenirCouleurStatut = (statut: string) => {
    switch (statut) {
      case 'publie': return 'bg-green-100 text-green-800';
      case 'brouillon': return 'bg-yellow-100 text-yellow-800';
      case 'archive': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const obtenirIconeRessource = (type: string) => {
    switch (type) {
      case 'document': return <FileText size={16} className="text-red-600" />;
      case 'video': return <Video size={16} className="text-blue-600" />;
      case 'image': return <Image size={16} className="text-green-600" />;
      default: return <FileText size={16} className="text-gray-600" />;
    }
  };

  const gererCreationCours = () => {
    const nouveauCoursComplet: Cours = {
      id: Date.now().toString(),
      ...nouveauCours,
      statut: 'brouillon',
      nombreEleves: 0,
      evaluation: 0,
      dateCreation: new Date(),
      ressources: []
    };

    setCours([...cours, nouveauCoursComplet]);
    setModalNouveauCours(false);
    setNouveauCours({
      titre: '',
      matiere: '',
      niveau: '',
      description: '',
      duree: 60,
      prix: 0
    });
  };

  const coursFiltres = cours.filter(c => {
    const correspondRecherche = c.titre.toLowerCase().includes(recherche.toLowerCase()) ||
                               c.matiere.toLowerCase().includes(recherche.toLowerCase());
    const correspondMatiere = filtreMatiere === 'tous' || c.matiere === filtreMatiere;
    const correspondStatut = filtreStatut === 'tous' || c.statut === filtreStatut;
    
    return correspondRecherche && correspondMatiere && correspondStatut;
  });

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <BookOpen className="mr-3 text-blue-600" size={28} />
              {utilisateurConnecte?.role === 'tuteur' ? 'Mes Cours' : 'Cours Disponibles'}
            </h2>
            <p className="text-gray-600 mt-1">
              {utilisateurConnecte?.role === 'tuteur' 
                ? 'Créez et gérez vos cours en ligne'
                : 'Découvrez les cours disponibles'
              }
            </p>
          </div>
          
          {utilisateurConnecte?.role === 'tuteur' && (
            <button
              onClick={() => setModalNouveauCours(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus size={20} />
              <span>Nouveau Cours</span>
            </button>
          )}
        </div>
      </div>

      {/* Filtres et recherche */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Rechercher un cours..."
              />
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="text-gray-400" size={20} />
              <select
                value={filtreMatiere}
                onChange={(e) => setFiltreMatiere(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="tous">Toutes les matières</option>
                {matieres.map(matiere => (
                  <option key={matiere} value={matiere}>{matiere}</option>
                ))}
              </select>
            </div>

            <select
              value={filtreStatut}
              onChange={(e) => setFiltreStatut(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="tous">Tous les statuts</option>
              <option value="publie">Publiés</option>
              <option value="brouillon">Brouillons</option>
              <option value="archive">Archivés</option>
            </select>
          </div>
        </div>
      </div>

      {/* Liste des cours */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {coursFiltres.map((coursItem) => (
          <div key={coursItem.id} className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-2">{coursItem.titre}</h3>
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-sm text-gray-600">{coursItem.matiere}</span>
                    <span className="text-gray-300">•</span>
                    <span className="text-sm text-gray-600">{coursItem.niveau}</span>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${obtenirCouleurStatut(coursItem.statut)}`}>
                  {coursItem.statut}
                </span>
              </div>

              <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                {coursItem.description}
              </p>

              <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                <span>{coursItem.duree} min</span>
                <span className="font-semibold text-blue-600">{coursItem.prix.toLocaleString()} CFA</span>
              </div>

              {coursItem.statut === 'publie' && (
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <span>{coursItem.nombreEleves} élèves</span>
                  <div className="flex items-center">
                    <span className="text-yellow-500">★</span>
                    <span className="ml-1">{coursItem.evaluation}</span>
                  </div>
                </div>
              )}

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setModalRessources(coursItem.id)}
                  className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                >
                  <Eye size={16} />
                  <span>Voir</span>
                </button>
                
                {utilisateurConnecte?.role === 'tuteur' && (
                  <>
                    <button className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                      <Edit size={16} />
                    </button>
                    <button className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal nouveau cours */}
      {modalNouveauCours && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Créer un Nouveau Cours
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Titre du cours
                </label>
                <input
                  type="text"
                  value={nouveauCours.titre}
                  onChange={(e) => setNouveauCours({...nouveauCours, titre: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: Algèbre linéaire avancée"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Matière
                  </label>
                  <select
                    value={nouveauCours.matiere}
                    onChange={(e) => setNouveauCours({...nouveauCours, matiere: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Sélectionner</option>
                    {matieres.map(matiere => (
                      <option key={matiere} value={matiere}>{matiere}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Niveau
                  </label>
                  <select
                    value={nouveauCours.niveau}
                    onChange={(e) => setNouveauCours({...nouveauCours, niveau: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Sélectionner</option>
                    {niveaux.map(niveau => (
                      <option key={niveau} value={niveau}>{niveau}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={nouveauCours.description}
                  onChange={(e) => setNouveauCours({...nouveauCours, description: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Décrivez le contenu du cours..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Durée (minutes)
                  </label>
                  <select
                    value={nouveauCours.duree}
                    onChange={(e) => setNouveauCours({...nouveauCours, duree: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value={60}>60 minutes</option>
                    <option value={90}>90 minutes</option>
                    <option value={120}>120 minutes</option>
                    <option value={180}>180 minutes</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Prix (CFA)
                  </label>
                  <input
                    type="number"
                    value={nouveauCours.prix}
                    onChange={(e) => setNouveauCours({...nouveauCours, prix: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="5000"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setModalNouveauCours(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={gererCreationCours}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Créer le Cours
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal ressources */}
      {modalRessources && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            {(() => {
              const coursActuel = cours.find(c => c.id === modalRessources);
              return (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-gray-900">
                      Ressources - {coursActuel?.titre}
                    </h3>
                    <button
                      onClick={() => setModalRessources(null)}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      ×
                    </button>
                  </div>

                  {utilisateurConnecte?.role === 'tuteur' && (
                    <div className="mb-6">
                      <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                        <Upload size={20} />
                        <span>Ajouter une Ressource</span>
                      </button>
                    </div>
                  )}

                  <div className="space-y-3">
                    {coursActuel?.ressources.map((ressource) => (
                      <div key={ressource.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-center space-x-3">
                          {obtenirIconeRessource(ressource.type)}
                          <div>
                            <p className="font-medium text-gray-900">{ressource.nom}</p>
                            <p className="text-sm text-gray-500">{ressource.taille}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {ressource.type === 'video' && (
                            <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                              <Play size={16} />
                            </button>
                          )}
                          <button className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors">
                            <Download size={16} />
                          </button>
                          {utilisateurConnecte?.role === 'tuteur' && (
                            <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                    
                    {coursActuel?.ressources.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <BookOpen size={48} className="mx-auto mb-4 opacity-50" />
                        <p>Aucune ressource disponible pour ce cours</p>
                      </div>
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionCours;