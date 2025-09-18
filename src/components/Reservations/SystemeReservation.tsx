import React, { useState } from 'react';
import { Calendar, Clock, User, MapPin, Video, Check, X, AlertCircle } from 'lucide-react';
import { format, addDays, startOfWeek, addWeeks } from 'date-fns';
import { fr } from 'date-fns/locale';

interface CreneauDisponible {
  id: string;
  tuteurId: string;
  tuteurNom: string;
  tuteurMatiere: string;
  date: Date;
  heureDebut: string;
  heureFin: string;
  prix: number;
  disponible: boolean;
  type: 'individuel' | 'groupe';
}

interface Reservation {
  id: string;
  creneauId: string;
  eleveId: string;
  statut: 'en_attente' | 'confirmee' | 'annulee' | 'terminee';
  dateReservation: Date;
  notes?: string;
}

const SystemeReservation: React.FC = () => {
  const [dateSelectionnee, setDateSelectionnee] = useState(new Date());
  const [creneauSelectionne, setCreneauSelectionne] = useState<CreneauDisponible | null>(null);
  const [modalReservation, setModalReservation] = useState(false);
  const [filtreMatiere, setFiltreMatiere] = useState('tous');
  const [filtreType, setFiltreType] = useState('tous');

  // Données simulées
  const [creneauxDisponibles] = useState<CreneauDisponible[]>([
    {
      id: '1',
      tuteurId: '1',
      tuteurNom: 'Aminata Diop',
      tuteurMatiere: 'Mathématiques',
      date: new Date(2024, 0, 16),
      heureDebut: '14:00',
      heureFin: '15:30',
      prix: 7500,
      disponible: true,
      type: 'individuel'
    },
    {
      id: '2',
      tuteurId: '2',
      tuteurNom: 'Omar Fall',
      tuteurMatiere: 'Physique',
      date: new Date(2024, 0, 16),
      heureDebut: '16:00',
      heureFin: '17:00',
      prix: 6000,
      disponible: true,
      type: 'groupe'
    },
    {
      id: '3',
      tuteurId: '3',
      tuteurNom: 'Fatou Sall',
      tuteurMatiere: 'Français',
      date: new Date(2024, 0, 17),
      heureDebut: '10:00',
      heureFin: '11:30',
      prix: 5500,
      disponible: true,
      type: 'individuel'
    }
  ]);

  const [reservations] = useState<Reservation[]>([
    {
      id: '1',
      creneauId: '1',
      eleveId: 'current-user',
      statut: 'confirmee',
      dateReservation: new Date(2024, 0, 15),
      notes: 'Révision pour le contrôle de demain'
    }
  ]);

  const matieres = ['Mathématiques', 'Physique', 'Chimie', 'Français', 'Anglais'];

  const obtenirCreneauxJour = (date: Date) => {
    return creneauxDisponibles.filter(creneau => 
      creneau.date.toDateString() === date.toDateString() &&
      (filtreMatiere === 'tous' || creneau.tuteurMatiere === filtreMatiere) &&
      (filtreType === 'tous' || creneau.type === filtreType)
    );
  };

  const obtenirCouleurStatut = (statut: string) => {
    switch (statut) {
      case 'confirmee': return 'bg-green-100 text-green-800';
      case 'en_attente': return 'bg-yellow-100 text-yellow-800';
      case 'annulee': return 'bg-red-100 text-red-800';
      case 'terminee': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const gererReservation = () => {
    if (!creneauSelectionne) return;
    
    // Logique de réservation
    console.log('Réservation du créneau:', creneauSelectionne);
    setModalReservation(false);
    setCreneauSelectionne(null);
  };

  const prochainsSeptJours = Array.from({ length: 7 }, (_, i) => addDays(dateSelectionnee, i));

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <Calendar className="mr-3 text-blue-600" size={28} />
              Réserver une Session
            </h2>
            <p className="text-gray-600 mt-1">
              Trouvez et réservez des créneaux avec vos tuteurs préférés
            </p>
          </div>
        </div>
      </div>

      {/* Filtres */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Matière
            </label>
            <select
              value={filtreMatiere}
              onChange={(e) => setFiltreMatiere(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="tous">Toutes les matières</option>
              {matieres.map(matiere => (
                <option key={matiere} value={matiere}>{matiere}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type de session
            </label>
            <select
              value={filtreType}
              onChange={(e) => setFiltreType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="tous">Tous les types</option>
              <option value="individuel">Cours individuel</option>
              <option value="groupe">Cours en groupe</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Semaine
            </label>
            <div className="flex space-x-2">
              <button
                onClick={() => setDateSelectionnee(addWeeks(dateSelectionnee, -1))}
                className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                ←
              </button>
              <button
                onClick={() => setDateSelectionnee(addWeeks(dateSelectionnee, 1))}
                className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Calendrier des créneaux */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Créneaux Disponibles - Semaine du {format(startOfWeek(dateSelectionnee, { weekStartsOn: 1 }), 'dd MMMM yyyy', { locale: fr })}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
          {prochainsSeptJours.map((jour, index) => (
            <div key={index} className="min-h-[200px]">
              <div className="text-center mb-3 p-2 bg-gray-50 rounded-lg">
                <p className="text-sm font-medium text-gray-600">
                  {format(jour, 'EEEE', { locale: fr })}
                </p>
                <p className="text-lg font-semibold text-gray-900">
                  {format(jour, 'dd')}
                </p>
              </div>

              <div className="space-y-2">
                {obtenirCreneauxJour(jour).map((creneau) => (
                  <div
                    key={creneau.id}
                    className={`p-3 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                      creneau.disponible 
                        ? 'border-blue-200 bg-blue-50 hover:bg-blue-100' 
                        : 'border-gray-200 bg-gray-50 opacity-50'
                    }`}
                    onClick={() => creneau.disponible && (setCreneauSelectionne(creneau), setModalReservation(true))}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-blue-800">
                        {creneau.heureDebut} - {creneau.heureFin}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        creneau.type === 'individuel' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-orange-100 text-orange-700'
                      }`}>
                        {creneau.type}
                      </span>
                    </div>
                    
                    <p className="text-sm font-medium text-gray-900 mb-1">
                      {creneau.tuteurNom}
                    </p>
                    <p className="text-xs text-gray-600 mb-2">
                      {creneau.tuteurMatiere}
                    </p>
                    <p className="text-sm font-bold text-blue-600">
                      {creneau.prix.toLocaleString()} CFA
                    </p>
                  </div>
                ))}
                
                {obtenirCreneauxJour(jour).length === 0 && (
                  <div className="text-center py-4 text-gray-500">
                    <p className="text-sm">Aucun créneau</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mes réservations */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Mes Réservations
        </h3>

        <div className="space-y-3">
          {reservations.map((reservation) => {
            const creneau = creneauxDisponibles.find(c => c.id === reservation.creneauId);
            if (!creneau) return null;

            return (
              <div key={reservation.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg">
                    <Calendar className="text-blue-600" size={20} />
                  </div>
                  
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="font-medium text-gray-900">{creneau.tuteurNom}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${obtenirCouleurStatut(reservation.statut)}`}>
                        {reservation.statut}
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <MapPin size={14} />
                        <span>{creneau.tuteurMatiere}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock size={14} />
                        <span>{format(creneau.date, 'dd/MM/yyyy')} - {creneau.heureDebut}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {reservation.statut === 'confirmee' && (
                    <button className="p-2 text-green-600 hover:bg-green-50 rounded-lg">
                      <Video size={18} />
                    </button>
                  )}
                  {reservation.statut === 'en_attente' && (
                    <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                      <X size={18} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal de réservation */}
      {modalReservation && creneauSelectionne && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Confirmer la Réservation
            </h3>
            
            <div className="space-y-4 mb-6">
              <div className="flex items-center space-x-3">
                <User className="text-gray-400" size={20} />
                <div>
                  <p className="font-medium text-gray-900">{creneauSelectionne.tuteurNom}</p>
                  <p className="text-sm text-gray-600">{creneauSelectionne.tuteurMatiere}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Calendar className="text-gray-400" size={20} />
                <div>
                  <p className="font-medium text-gray-900">
                    {format(creneauSelectionne.date, 'EEEE dd MMMM yyyy', { locale: fr })}
                  </p>
                  <p className="text-sm text-gray-600">
                    {creneauSelectionne.heureDebut} - {creneauSelectionne.heureFin}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <AlertCircle className="text-gray-400" size={20} />
                <div>
                  <p className="font-medium text-gray-900">Prix: {creneauSelectionne.prix.toLocaleString()} CFA</p>
                  <p className="text-sm text-gray-600">Type: {creneauSelectionne.type}</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes (optionnel)
                </label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                  placeholder="Ajoutez des notes pour le tuteur..."
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setModalReservation(false)}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={gererReservation}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Confirmer la Réservation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SystemeReservation;