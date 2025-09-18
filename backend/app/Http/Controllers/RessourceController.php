<?php

namespace App\Http\Controllers;

use App\Http\Requests\RessourceRequest;
use App\Models\Ressource;
use App\Models\Session;
use App\Models\Cours;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class RessourceController extends Controller
{
    public function __construct()
    {
        $this->middleware('auth:api');
    }

    /**
     * Liste des ressources d'une session ou cours
     */
    public function index(Request $request): JsonResponse
    {
        $query = Ressource::with(['proprietaire']);

        if ($request->has('session_id')) {
            $query->where('session_id', $request->session_id);
        }

        if ($request->has('cours_id')) {
            $query->where('cours_id', $request->cours_id);
        }

        $ressources = $query->orderBy('created_at', 'desc')->get();

        return response()->json([
            'success' => true,
            'ressources' => $ressources
        ]);
    }

    /**
     * Ajouter une ressource
     */
    public function store(RessourceRequest $request): JsonResponse
    {
        try {
            $user = auth()->user();

            // Vérifier les autorisations
            if ($request->has('session_id')) {
                $session = Session::findOrFail($request->session_id);
                if (!$this->peutGererRessource($user, $session)) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Accès non autorisé'
                    ], 403);
                }
            }

            if ($request->has('cours_id')) {
                $cours = Cours::findOrFail($request->cours_id);
                if ($user->role !== 'tuteur' || $cours->tuteur_id !== $user->tuteur->id) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Accès non autorisé'
                    ], 403);
                }
            }

            // Upload du fichier
            $fichierUrl = null;
            $tailleFichier = null;

            if ($request->hasFile('fichier')) {
                $fichier = $request->file('fichier');
                $nomFichier = time() . '_' . $fichier->getClientOriginalName();
                $cheminFichier = $fichier->storeAs('ressources', $nomFichier, 'public');
                $fichierUrl = Storage::url($cheminFichier);
                $tailleFichier = $fichier->getSize();
            }

            $ressource = Ressource::create([
                'session_id' => $request->session_id,
                'cours_id' => $request->cours_id,
                'proprietaire_id' => $user->id,
                'nom_fichier' => $request->nom_fichier ?? $fichier->getClientOriginalName(),
                'type_fichier' => $request->type_fichier,
                'taille_fichier' => $tailleFichier,
                'url_fichier' => $fichierUrl ?? $request->url_fichier,
                'description' => $request->description,
                'visible_eleve' => $request->visible_eleve ?? true,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Ressource ajoutée avec succès',
                'ressource' => $ressource->load('proprietaire')
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de l\'ajout de la ressource',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Afficher une ressource
     */
    public function show(Ressource $ressource): JsonResponse
    {
        $user = auth()->user();

        if (!$this->peutVoirRessource($user, $ressource)) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        return response()->json([
            'success' => true,
            'ressource' => $ressource->load(['proprietaire', 'session', 'cours'])
        ]);
    }

    /**
     * Modifier une ressource
     */
    public function update(RessourceRequest $request, Ressource $ressource): JsonResponse
    {
        $user = auth()->user();

        if ($ressource->proprietaire_id !== $user->id && $user->role !== 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'Modification non autorisée'
            ], 403);
        }

        try {
            // Upload nouveau fichier si fourni
            if ($request->hasFile('fichier')) {
                // Supprimer l'ancien fichier
                if ($ressource->url_fichier && Storage::exists($ressource->url_fichier)) {
                    Storage::delete($ressource->url_fichier);
                }

                $fichier = $request->file('fichier');
                $nomFichier = time() . '_' . $fichier->getClientOriginalName();
                $cheminFichier = $fichier->storeAs('ressources', $nomFichier, 'public');
                $fichierUrl = Storage::url($cheminFichier);
                $tailleFichier = $fichier->getSize();

                $ressource->update([
                    'url_fichier' => $fichierUrl,
                    'taille_fichier' => $tailleFichier,
                ]);
            }

            $ressource->update($request->except(['fichier']));

            return response()->json([
                'success' => true,
                'message' => 'Ressource modifiée avec succès',
                'ressource' => $ressource->load('proprietaire')
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la modification',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Supprimer une ressource
     */
    public function destroy(Ressource $ressource): JsonResponse
    {
        $user = auth()->user();

        if ($ressource->proprietaire_id !== $user->id && $user->role !== 'admin') {
            return response()->json([
                'success' => false,
                'message' => 'Suppression non autorisée'
            ], 403);
        }

        try {
            // Supprimer le fichier du stockage
            if ($ressource->url_fichier && Storage::exists($ressource->url_fichier)) {
                Storage::delete($ressource->url_fichier);
            }

            $ressource->delete();

            return response()->json([
                'success' => true,
                'message' => 'Ressource supprimée avec succès'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Erreur lors de la suppression',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Télécharger une ressource
     */
    public function telecharger(Ressource $ressource)
    {
        $user = auth()->user();

        if (!$this->peutVoirRessource($user, $ressource)) {
            return response()->json([
                'success' => false,
                'message' => 'Accès non autorisé'
            ], 403);
        }

        if (!Storage::exists($ressource->url_fichier)) {
            return response()->json([
                'success' => false,
                'message' => 'Fichier non trouvé'
            ], 404);
        }

        return Storage::download($ressource->url_fichier, $ressource->nom_fichier);
    }

    // Méthodes privées
    private function peutGererRessource($user, $session): bool
    {
        if ($user->role === 'admin') return true;
        if ($user->role === 'tuteur') return $session->tuteur_id === $user->tuteur->id;
        return false;
    }

    private function peutVoirRessource($user, $ressource): bool
    {
        if ($user->role === 'admin') return true;
        if ($ressource->proprietaire_id === $user->id) return true;
        
        if ($ressource->session_id) {
            $session = $ressource->session;
            return ($session->tuteur_id === $user->tuteur?->id || 
                    $session->eleve_id === $user->eleve?->id) && 
                   $ressource->visible_eleve;
        }

        return false;
    }
}