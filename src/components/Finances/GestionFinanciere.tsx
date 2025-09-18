import React, { useState } from 'react';
import { DollarSign, TrendingUp, TrendingDown, Calendar, Download, Filter, CreditCard, Wallet, PieChart } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart as RechartsPieChart, Cell } from 'recharts';
import { utiliserAuthentification } from '../../contexts/ContexteAuthentification';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Transaction {
  id: string;
  type: 'revenus' | 'paiement' | 'commission' | 'remboursement';
  montant: number;
  description: string;
  date: Date;
  statut: 'valide' | 'en_attente' | 'echec';
  methode: 'stripe' | 'paypal' | 'mobile_money' | 'virement';
}

interface Abonnement {
  id: string;
  type: 'basique' | 'premium' | 'illimite';
  prix: number;
  dateDebut: Date;
  dateFin: Date;
  actif: boolean;
  sessionsIncluses: number;
  sessionsUtilisees: number;
}

const GestionFinanciere: React.FC = () => {
  const { utilisateurConnecte } = utiliserAuthentification();
  const [periodeSelectionnee, setPeriodeSelectionnee] = useState('mois');
  const [filtreType, setFiltreType] = useState('tous');

  // Données simulées pour tuteur
  const statistiquesTuteur = {
    revenusMois: 125000,
    revenusTotal: 850000,
    sessionsPayees: 28,
    tauxCommission: 15,
    soldeDisponible: 95000,
    prochainVirement: new Date(2024, 0, 25)
  };

  // Données simulées pour élève
  const statistiquesEleve = {
    depensesMois: 45000,
    depensesTotal: 180000,
    sessionsAchetees: 12,
    abonnementActuel: 'premium',
    prochainRenouvellement: new Date(2024, 1, 15)
  };

  const [transactions] = useState<Transaction[]>([
    {
      id: '1',
      type: 'revenus',
      montant: 7500,
      description: 'Session Mathématiques - Moussa Kane',
      date: new Date(2024, 0, 15),
      statut: 'valide',
      methode: 'stripe'
    },
    {
      id: '2',
      type: 'commission',
      montant: -1125,
      description: 'Commission plateforme (15%)',
      date: new Date(2024, 0, 15),
      statut: 'valide',
      methode: 'stripe'
    },
    {
      id: '3',
      type: 'paiement',
      montant: -25000,
      description: 'Abonnement Premium - 1 mois',
      date: new Date(2024, 0, 10),
      statut: 'valide',
      methode: 'mobile_money'
    },
    {
      id: '4',
      type: 'revenus',
      montant: 9000,
      description: 'Session Physique - Fatou Sall',
      date: new Date(2024, 0, 12),
      statut: 'valide',
      methode: 'paypal'
    }
  ]);

  const [donneesGraphiques] = useState({
    revenusParMois: [
      { mois: 'Oct', revenus: 85000, depenses: 35000 },
      { mois: 'Nov', revenus: 95000, depenses: 40000 },
      { mois: 'Déc', revenus: 110000, depenses: 38000 },
      { mois: 'Jan', revenus: 125000, depenses: 45000 }
    ],
    repartitionDepenses: [
      { nom: 'Sessions', valeur: 60, couleur: '#3B82F6' },
      { nom: 'Abonnement', valeur: 25, couleur: '#10B981' },
      { nom: 'Matériel', valeur: 10, couleur: '#F59E0B' },
      { nom: 'Autres', valeur: 5, couleur: '#8B5CF6' }
    ]
  });

  const abonnements = [
    {
      type: 'basique',
      nom: 'Basique',
      prix: 15000,
      sessions: 4,
      avantages: ['4 sessions par mois', 'Support email', 'Accès aux ressources de base']
    },
    {
      type: 'premium',
      nom: 'Premium',
      prix: 25000,
      sessions: 8,
      avantages: ['8 sessions par mois', 'Support prioritaire', 'Accès à toutes les ressources', 'Enregistrement des sessions']
    },
    {
      type: 'illimite',
      nom: 'Illimité',
      prix: 40000,
      sessions: -1,
      avantages: ['Sessions illimitées', 'Support 24/7', 'Accès premium', 'Coaching personnalisé']
    }
  ];

  const obtenirCouleurStatut = (statut: string) => {
    switch (statut) {
      case 'valide': return 'bg-green-100 text-green-800';
      case 'en_attente': return 'bg-yellow-100 text-yellow-800';
      case 'echec': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const obtenirIconeMethode = (methode: string) => {
    switch (methode) {
      case 'stripe': return <CreditCard size={16} className="text-blue-600" />;
      case 'paypal': return <Wallet size={16} className="text-blue-800" />;
      case 'mobile_money': return <DollarSign size={16} className="text-green-600" />;
      default: return <DollarSign size={16} className="text-gray-600" />;
    }
  };

  const transactionsFiltrees = transactions.filter(t => 
    filtreType === 'tous' || t.type === filtreType
  );

  const CarteStatistique = ({ titre, valeur, icone: Icone, couleur, changement, unite = '' }: any) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{titre}</p>
          <p className={`text-2xl font-bold ${couleur}`}>
            {typeof valeur === 'number' ? valeur.toLocaleString() : valeur}{unite}
          </p>
          {changement && (
            <p className={`text-xs mt-1 flex items-center ${changement > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {changement > 0 ? <TrendingUp size={12} className="mr-1" /> : <TrendingDown size={12} className="mr-1" />}
              {Math.abs(changement)}% ce mois
            </p>
          )}
        </div>
        <div className={`p-3 rounded-full ${
          couleur === 'text-blue-600' ? 'bg-blue-50' : 
          couleur === 'text-green-600' ? 'bg-green-50' : 
          couleur === 'text-orange-600' ? 'bg-orange-50' : 'bg-purple-50'
        }`}>
          <Icone size={24} className={couleur} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <DollarSign className="mr-3 text-green-600" size={28} />
              {utilisateurConnecte?.role === 'tuteur' ? 'Mes Revenus' : 'Mon Abonnement'}
            </h2>
            <p className="text-gray-600 mt-1">
              {utilisateurConnecte?.role === 'tuteur' 
                ? 'Suivez vos revenus et gérez vos paiements'
                : 'Gérez votre abonnement et vos paiements'
              }
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            <select
              value={periodeSelectionnee}
              onChange={(e) => setPeriodeSelectionnee(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="semaine">Cette semaine</option>
              <option value="mois">Ce mois</option>
              <option value="trimestre">Ce trimestre</option>
              <option value="annee">Cette année</option>
            </select>
            
            <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Download size={20} />
              <span>Exporter</span>
            </button>
          </div>
        </div>
      </div>

      {/* Statistiques principales */}
      {utilisateurConnecte?.role === 'tuteur' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <CarteStatistique
            titre="Revenus ce Mois"
            valeur={statistiquesTuteur.revenusMois}
            icone={DollarSign}
            couleur="text-green-600"
            changement={18.5}
            unite=" CFA"
          />
          <CarteStatistique
            titre="Revenus Total"
            valeur={statistiquesTuteur.revenusTotal}
            icone={TrendingUp}
            couleur="text-blue-600"
            unite=" CFA"
          />
          <CarteStatistique
            titre="Sessions Payées"
            valeur={statistiquesTuteur.sessionsPayees}
            icone={Calendar}
            couleur="text-orange-600"
            changement={12.3}
          />
          <CarteStatistique
            titre="Solde Disponible"
            valeur={statistiquesTuteur.soldeDisponible}
            icone={Wallet}
            couleur="text-purple-600"
            unite=" CFA"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <CarteStatistique
            titre="Dépenses ce Mois"
            valeur={statistiquesEleve.depensesMois}
            icone={DollarSign}
            couleur="text-red-600"
            changement={-5.2}
            unite=" CFA"
          />
          <CarteStatistique
            titre="Dépenses Total"
            valeur={statistiquesEleve.depensesTotal}
            icone={TrendingDown}
            couleur="text-blue-600"
            unite=" CFA"
          />
          <CarteStatistique
            titre="Sessions Achetées"
            valeur={statistiquesEleve.sessionsAchetees}
            icone={Calendar}
            couleur="text-orange-600"
            changement={8.7}
          />
          <CarteStatistique
            titre="Abonnement"
            valeur="Premium"
            icone={CreditCard}
            couleur="text-purple-600"
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Graphique des revenus/dépenses */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {utilisateurConnecte?.role === 'tuteur' ? 'Évolution des Revenus' : 'Évolution des Dépenses'}
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={donneesGraphiques.revenusParMois}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="mois" />
              <YAxis />
              <Tooltip formatter={(value: any) => [`${value.toLocaleString()} CFA`, utilisateurConnecte?.role === 'tuteur' ? 'Revenus' : 'Dépenses']} />
              <Line 
                type="monotone" 
                dataKey={utilisateurConnecte?.role === 'tuteur' ? 'revenus' : 'depenses'}
                stroke={utilisateurConnecte?.role === 'tuteur' ? '#10B981' : '#EF4444'}
                strokeWidth={3}
                dot={{ fill: utilisateurConnecte?.role === 'tuteur' ? '#10B981' : '#EF4444', strokeWidth: 2, r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Répartition des dépenses (pour élèves) ou prochains paiements (pour tuteurs) */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          {utilisateurConnecte?.role === 'eleve' ? (
            <>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Répartition des Dépenses
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <RechartsPieChart>
                  <Pie
                    data={donneesGraphiques.repartitionDepenses}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="valeur"
                    label={({ nom, valeur }) => `${nom}: ${valeur}%`}
                  >
                    {donneesGraphiques.repartitionDepenses.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.couleur} />
                    ))}
                  </Pie>
                  <Tooltip />
                </RechartsPieChart>
              </ResponsiveContainer>
            </>
          ) : (
            <>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Informations de Paiement
              </h3>
              <div className="space-y-4">
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-green-900">Prochain Virement</p>
                      <p className="text-sm text-green-700">
                        {format(statistiquesTuteur.prochainVirement, 'dd MMMM yyyy', { locale: fr })}
                      </p>
                    </div>
                    <p className="text-lg font-bold text-green-600">
                      {statistiquesTuteur.soldeDisponible.toLocaleString()} CFA
                    </p>
                  </div>
                </div>
                
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-blue-900">Taux de Commission</p>
                      <p className="text-sm text-blue-700">Commission plateforme</p>
                    </div>
                    <p className="text-lg font-bold text-blue-600">
                      {statistiquesTuteur.tauxCommission}%
                    </p>
                  </div>
                </div>
                
                <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-orange-900">Sessions ce Mois</p>
                      <p className="text-sm text-orange-700">Sessions payées</p>
                    </div>
                    <p className="text-lg font-bold text-orange-600">
                      {statistiquesTuteur.sessionsPayees}
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Abonnements (pour élèves) */}
      {utilisateurConnecte?.role === 'eleve' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">
            Plans d'Abonnement
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {abonnements.map((abonnement) => (
              <div
                key={abonnement.type}
                className={`border-2 rounded-xl p-6 transition-all hover:shadow-lg ${
                  abonnement.type === 'premium' 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="text-center mb-6">
                  <h4 className="text-xl font-bold text-gray-900 mb-2">
                    {abonnement.nom}
                  </h4>
                  <div className="text-3xl font-bold text-blue-600 mb-1">
                    {abonnement.prix.toLocaleString()} CFA
                  </div>
                  <p className="text-sm text-gray-600">par mois</p>
                </div>
                
                <ul className="space-y-3 mb-6">
                  {abonnement.avantages.map((avantage, index) => (
                    <li key={index} className="flex items-center text-sm text-gray-600">
                      <div className="w-2 h-2 bg-blue-600 rounded-full mr-3"></div>
                      {avantage}
                    </li>
                  ))}
                </ul>
                
                <button
                  className={`w-full py-3 px-4 rounded-lg font-medium transition-colors ${
                    abonnement.type === 'premium'
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                  }`}
                >
                  {abonnement.type === 'premium' ? 'Abonnement Actuel' : 'Choisir ce Plan'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Historique des transactions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">
            Historique des Transactions
          </h3>
          
          <div className="flex items-center space-x-3">
            <Filter className="text-gray-400" size={20} />
            <select
              value={filtreType}
              onChange={(e) => setFiltreType(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="tous">Toutes les transactions</option>
              <option value="revenus">Revenus</option>
              <option value="paiement">Paiements</option>
              <option value="commission">Commissions</option>
              <option value="remboursement">Remboursements</option>
            </select>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-medium text-gray-600">Date</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Description</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Méthode</th>
                <th className="text-left py-3 px-4 font-medium text-gray-600">Statut</th>
                <th className="text-right py-3 px-4 font-medium text-gray-600">Montant</th>
              </tr>
            </thead>
            <tbody>
              {transactionsFiltrees.map((transaction) => (
                <tr key={transaction.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 text-sm text-gray-600">
                    {format(transaction.date, 'dd/MM/yyyy', { locale: fr })}
                  </td>
                  <td className="py-3 px-4">
                    <p className="text-sm font-medium text-gray-900">{transaction.description}</p>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center space-x-2">
                      {obtenirIconeMethode(transaction.methode)}
                      <span className="text-sm text-gray-600 capitalize">
                        {transaction.methode.replace('_', ' ')}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${obtenirCouleurStatut(transaction.statut)}`}>
                      {transaction.statut}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span className={`font-medium ${
                      transaction.montant > 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.montant > 0 ? '+' : ''}{transaction.montant.toLocaleString()} CFA
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default GestionFinanciere;