import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, Search, Phone, Video, MoreVertical, Paperclip, Smile, Users } from 'lucide-react';
import { utiliserAuthentification } from '../../contexts/ContexteAuthentification';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Message {
  id: string;
  expediteurId: string;
  expediteurNom: string;
  contenu: string;
  dateEnvoi: Date;
  lu: boolean;
  type: 'texte' | 'fichier' | 'image';
}

interface Conversation {
  id: string;
  participantId: string;
  participantNom: string;
  participantRole: 'tuteur' | 'eleve';
  participantAvatar?: string;
  dernierMessage?: Message;
  messagesNonLus: number;
  enLigne: boolean;
  messages: Message[];
}

const SystemeMessagerie: React.FC = () => {
  const { utilisateurConnecte } = utiliserAuthentification();
  const [conversationActive, setConversationActive] = useState<string | null>(null);
  const [nouveauMessage, setNouveauMessage] = useState('');
  const [recherche, setRecherche] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Données simulées
  const [conversations, setConversations] = useState<Conversation[]>([
    {
      id: '1',
      participantId: '2',
      participantNom: 'Aminata Diop',
      participantRole: 'tuteur',
      messagesNonLus: 2,
      enLigne: true,
      messages: [
        {
          id: '1',
          expediteurId: '2',
          expediteurNom: 'Aminata Diop',
          contenu: 'Bonjour ! J\'espère que vous allez bien. Êtes-vous prêt pour notre session de mathématiques de demain ?',
          dateEnvoi: new Date(2024, 0, 15, 14, 30),
          lu: false,
          type: 'texte'
        },
        {
          id: '2',
          expediteurId: utilisateurConnecte?.id || '1',
          expediteurNom: utilisateurConnecte?.prenom + ' ' + utilisateurConnecte?.nom || 'Vous',
          contenu: 'Bonjour Aminata ! Oui, je suis prêt. J\'ai quelques questions sur les équations différentielles.',
          dateEnvoi: new Date(2024, 0, 15, 14, 35),
          lu: true,
          type: 'texte'
        },
        {
          id: '3',
          expediteurId: '2',
          expediteurNom: 'Aminata Diop',
          contenu: 'Parfait ! Nous pourrons les aborder ensemble. N\'hésitez pas à préparer vos questions.',
          dateEnvoi: new Date(2024, 0, 15, 14, 40),
          lu: false,
          type: 'texte'
        }
      ]
    },
    {
      id: '2',
      participantId: '3',
      participantNom: 'Omar Fall',
      participantRole: 'tuteur',
      messagesNonLus: 0,
      enLigne: false,
      messages: [
        {
          id: '4',
          expediteurId: utilisateurConnecte?.id || '1',
          expediteurNom: utilisateurConnecte?.prenom + ' ' + utilisateurConnecte?.nom || 'Vous',
          contenu: 'Merci pour le cours de physique d\'aujourd\'hui !',
          dateEnvoi: new Date(2024, 0, 14, 16, 0),
          lu: true,
          type: 'texte'
        },
        {
          id: '5',
          expediteurId: '3',
          expediteurNom: 'Omar Fall',
          contenu: 'De rien ! Continuez à pratiquer les exercices que je vous ai donnés.',
          dateEnvoi: new Date(2024, 0, 14, 16, 15),
          lu: true,
          type: 'texte'
        }
      ]
    },
    {
      id: '3',
      participantId: '4',
      participantNom: 'Fatou Sall',
      participantRole: 'eleve',
      messagesNonLus: 1,
      enLigne: true,
      messages: [
        {
          id: '6',
          expediteurId: '4',
          expediteurNom: 'Fatou Sall',
          contenu: 'Bonjour ! Pouvez-vous m\'aider avec les exercices de chimie ?',
          dateEnvoi: new Date(2024, 0, 15, 10, 0),
          lu: false,
          type: 'texte'
        }
      ]
    }
  ]);

  useEffect(() => {
    scrollToBottom();
  }, [conversationActive, conversations]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const envoyerMessage = () => {
    if (!nouveauMessage.trim() || !conversationActive) return;

    const nouveauMessageObj: Message = {
      id: Date.now().toString(),
      expediteurId: utilisateurConnecte?.id || '1',
      expediteurNom: utilisateurConnecte?.prenom + ' ' + utilisateurConnecte?.nom || 'Vous',
      contenu: nouveauMessage,
      dateEnvoi: new Date(),
      lu: true,
      type: 'texte'
    };

    setConversations(conversations.map(conv => {
      if (conv.id === conversationActive) {
        return {
          ...conv,
          messages: [...conv.messages, nouveauMessageObj],
          dernierMessage: nouveauMessageObj
        };
      }
      return conv;
    }));

    setNouveauMessage('');
  };

  const marquerCommeLu = (conversationId: string) => {
    setConversations(conversations.map(conv => {
      if (conv.id === conversationId) {
        return {
          ...conv,
          messagesNonLus: 0,
          messages: conv.messages.map(msg => ({ ...msg, lu: true }))
        };
      }
      return conv;
    }));
  };

  const conversationsFiltrees = conversations.filter(conv =>
    conv.participantNom.toLowerCase().includes(recherche.toLowerCase())
  );

  const conversationActuelle = conversations.find(conv => conv.id === conversationActive);

  const obtenirInitiales = (nom: string) => {
    return nom.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-[600px] flex">
      {/* Liste des conversations */}
      <div className="w-1/3 border-r border-gray-200 flex flex-col">
        {/* En-tête */}
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center mb-4">
            <MessageSquare className="mr-2 text-blue-600" size={24} />
            Messages
          </h2>
          
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Rechercher une conversation..."
            />
          </div>
        </div>

        {/* Liste des conversations */}
        <div className="flex-1 overflow-y-auto">
          {conversationsFiltrees.map((conversation) => (
            <div
              key={conversation.id}
              onClick={() => {
                setConversationActive(conversation.id);
                marquerCommeLu(conversation.id);
              }}
              className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${
                conversationActive === conversation.id ? 'bg-blue-50 border-blue-200' : ''
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="h-12 w-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-semibold">
                      {obtenirInitiales(conversation.participantNom)}
                    </span>
                  </div>
                  {conversation.enLigne && (
                    <div className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 rounded-full border-2 border-white"></div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-gray-900 truncate">
                      {conversation.participantNom}
                    </p>
                    {conversation.messagesNonLus > 0 && (
                      <span className="bg-blue-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                        {conversation.messagesNonLus}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-600 truncate">
                      {conversation.messages[conversation.messages.length - 1]?.contenu || 'Aucun message'}
                    </p>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      conversation.participantRole === 'tuteur' 
                        ? 'bg-blue-100 text-blue-700' 
                        : 'bg-green-100 text-green-700'
                    }`}>
                      {conversation.participantRole === 'tuteur' ? 'Tuteur' : 'Élève'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Zone de conversation */}
      <div className="flex-1 flex flex-col">
        {conversationActuelle ? (
          <>
            {/* En-tête de conversation */}
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="h-10 w-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-semibold">
                      {obtenirInitiales(conversationActuelle.participantNom)}
                    </span>
                  </div>
                  {conversationActuelle.enLigne && (
                    <div className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 rounded-full border-2 border-white"></div>
                  )}
                </div>
                
                <div>
                  <p className="font-medium text-gray-900">{conversationActuelle.participantNom}</p>
                  <p className="text-sm text-gray-500">
                    {conversationActuelle.enLigne ? 'En ligne' : 'Hors ligne'}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <button className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                  <Phone size={20} />
                </button>
                <button className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                  <Video size={20} />
                </button>
                <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                  <MoreVertical size={20} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {conversationActuelle.messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.expediteurId === utilisateurConnecte?.id ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      message.expediteurId === utilisateurConnecte?.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <p className="text-sm">{message.contenu}</p>
                    <p
                      className={`text-xs mt-1 ${
                        message.expediteurId === utilisateurConnecte?.id
                          ? 'text-blue-100'
                          : 'text-gray-500'
                      }`}
                    >
                      {format(message.dateEnvoi, 'HH:mm', { locale: fr })}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Zone de saisie */}
            <div className="p-4 border-t border-gray-200">
              <div className="flex items-center space-x-3">
                <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                  <Paperclip size={20} />
                </button>
                
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={nouveauMessage}
                    onChange={(e) => setNouveauMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && envoyerMessage()}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Tapez votre message..."
                  />
                </div>
                
                <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                  <Smile size={20} />
                </button>
                
                <button
                  onClick={envoyerMessage}
                  disabled={!nouveauMessage.trim()}
                  className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageSquare size={64} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500 text-lg">Sélectionnez une conversation</p>
              <p className="text-gray-400 text-sm">Choisissez une conversation pour commencer à discuter</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SystemeMessagerie;