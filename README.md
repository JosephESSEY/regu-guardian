# Regu Guardian (Brand Guardian AI)

> **Regu Guardian** (ou **Brand Guardian AI**) est une solution d'audit de conformité de marque automatisée pour le contenu vidéo. Elle analyse les vidéos (notamment les vidéos YouTube) à l'aide d'agents IA pour détecter les violations de conformité de marque, les déclarations trompeuses et les manquements réglementaires (par exemple, les directives de la FTC sur les partenariats ou les spécifications publicitaires de YouTube).

---

## Architecture & Fonctionnement

L'application est divisée en un **backend** basé sur Python (FastAPI et LangGraph) et un **frontend** basé sur React (Vite, TypeScript, TailwindCSS).

```mermaid
graph TD
    A[Utilisateur / URL Vidéo] -->|Soumission| B(FastAPI Endpoint: /audit)
    B -->|Déclenchement du Graphe| C[LangGraph Workflow]
    
    subgraph LangGraph [Orchestration Agentique]
        C --> D[Nœud 1: Indexeur]
        D -->|yt_dlp| E[Téléchargement Local]
        E -->|Upload| F[Azure Video Indexer]
        F -->|Speech-to-Text & OCR| G[Extraction Transcript & OCR]
        
        G --> H[Nœud 2: Auditeur]
        H -->|Recherche de Similarité RAG| I[Azure AI Search]
        I -->|Règles Réglementaires| H
        H -->|Analyse & RAG Prompt| J[Azure OpenAI GPT-4o]
        J -->|Formatage JSON Strict| K[Résultats de Conformité]
    end
    
    K -->|Réponse API| B
    B -->|Affichage des résultats| L[Frontend React]
```

### 1. Nœuds de Traitement (LangGraph)
*   **Nœud Indexeur (`indexer`)** : 
    1. Télécharge la vidéo via `yt_dlp`.
    2. Importe la vidéo sur **Azure Video Indexer** pour un traitement cloud.
    3. Extrait la transcription complète (Speech-to-Text) ainsi que les textes affichés à l'écran (OCR).
*   **Nœud Auditeur (`auditor`)** :
    1. Récupère la transcription et le texte OCR consolidés.
    2. Effectue une recherche vectorielle sémantique dans la base de connaissances **Azure AI Search** pour obtenir les règles de conformité pertinentes.
    3. Interroge **Azure OpenAI (GPT-4o)** en injectant les règles extraites (RAG) et les données textuelles de la vidéo pour générer un rapport JSON structuré contenant les violations détectées.

---

## Structure du Projet

```text
regu-guardian/
├── backend/
│   ├── data/                 # Documents réglementaires PDF source (ex: FTC guide)
│   ├── scripts/              # Scripts utilitaires (ex: indexation RAG)
│   │   └── index_documents.py
│   └── src/
│       ├── api/              # API FastAPI et configuration Télémétrie
│       │   ├── server.py
│       │   └── telemetry.py
│       ├── graph/            # Définition du graphe de l'Agent LangGraph
│       │   ├── nodes.py      # Logique de l'indexeur et de l'auditeur
│       │   ├── state.py      # Schéma d'état partagé (State)
│       │   └── workflow.py   # Assemblage et compilation du graphe
│       └── services/         # Intégrations de services (Azure Video Indexer)
│           └── video_indexer.py
├── frontend/                 # Application React + Vite + TypeScript + TailwindCSS
│   ├── src/
│   │   ├── components/       # Composants d'interface (Sidebar, Topbar)
│   │   ├── views/            # Vues de l'application (Dashboard, AuditHistory, ReportsAnalytics, Settings)
│   │   ├── services/         # Client d'appel API vers le backend (api.ts)
│   │   └── contexts/         # Contextes globaux (ThemeContext, LanguageContext)
│   └── vite.config.ts        # Configuration du proxy pour FastAPI local
├── main.py                   # Script de simulation d'audit en ligne de commande (CLI)
├── pyproject.toml            # Dépendances Python gérées via 'uv'
└── README.md                 # Ce fichier
```

---

## Configuration de l'environnement (`.env`)

Créez un fichier `.env` à la racine du projet en vous basant sur la structure suivante pour configurer l'ensemble des services Cloud Azure et outils d'observabilité :

```env
# --- AZURE STORAGE ---
AZURE_STORAGE_CONNECTION_STRING="votre_chaine_de_connexion"

# --- AZURE OPENAI CONFIG ---
AZURE_OPENAI_API_KEY="votre_cle_api"
AZURE_OPENAI_ENDPOINT="https://votre-point-de-terminaison.cognitiveservices.azure.com"
AZURE_OPENAI_API_VERSION="2024-12-01-preview"
AZURE_OPENAI_CHAT_DEPLOYMENT="gpt-4o"
AZURE_OPENAI_EMBEDDING_DEPLOYMENT="text-embedding-3-small"

# --- AZURE AI SEARCH (Base de connaissances) ---
AZURE_SEARCH_ENDPOINT="https://votre-recherche.search.windows.net"
AZURE_SEARCH_API_KEY="votre_cle_api_search"
AZURE_SEARCH_INDEX_NAME="brand-compliance-rules"

# --- AZURE VIDEO INDEXER CONFIG ---
AZURE_VI_NAME="votre-video-indexer-name"
AZURE_VI_LOCATION="eastus"
AZURE_VI_ACCOUNT_ID="votre_account_id"
AZURE_SUBSCRIPTION_ID="votre_subscription_id"
AZURE_RESOURCE_GROUP="votre_resource_group"

# --- AZURE MONITORING (Télémétrie) ---
APPLICATIONINSIGHTS_CONNECTION_STRING="votre_chaine_connexion_app_insights"

# --- LANGSMITH TRACING (Optionnel pour le débogage) ---
LANGCHAIN_TRACING_V2=true
LANGCHAIN_ENDPOINT="https://api.smith.langchain.com"
LANGCHAIN_API_KEY="votre_cle_langsmith"
LANGCHAIN_PROJECT="brand-guardian"
```

---

## Installation & Démarrage

### 1. Prérequis
Assurez-vous d'avoir installé :
*   **Python 3.14+** (défini dans le fichier de configuration du projet)
*   **Node.js & npm**
*   Le gestionnaire de paquets Python **`uv`** (fortement recommandé pour gérer l'environnement virtuel et les dépendances rapidement).

---

### 2. Configuration & Lancement du Backend

#### Étape A : Installation des dépendances et initialisation de l'environnement virtuel
À la racine du projet :
```bash
# Avec uv : synchronisation et création de l'environnement virtuel automatique
uv sync
```
*Si vous préférez pip classique :*
```bash
python -m venv .venv
# Sur Windows
.venv\Scripts\activate
# Sur macOS/Linux
source .venv/bin/activate

pip install -e .
```

#### Étape B : Indexation des documents de règles réglementaires
Le système utilise le RAG pour valider la conformité. Vous devez d'abord découper et charger les fichiers PDF de règles (présents dans `backend/data/`) dans votre index de recherche vectorielle Azure Search :
```bash
uv run python backend/scripts/index_documents.py
```

#### Étape C : Lancer la simulation en ligne de commande (CLI)
Pour vérifier rapidement que le pipeline fonctionne sans interface graphique, exécutez :
```bash
uv run python main.py
```

#### Étape D : Démarrer le serveur API FastAPI
Pour exposer l'API pour le frontend, lancez le serveur Uvicorn :
```bash
uv run uvicorn backend.src.api.server:app --reload
```
Le serveur démarrera sur `http://localhost:8000`. L'interface de documentation interactive Swagger (OpenAPI) est accessible sur `http://localhost:8000/docs`.

---

### 3. Configuration & Lancement du Frontend

#### Étape A : Installation des dépendances
Naviguez dans le dossier `frontend` :
```bash
cd frontend
npm install
```

#### Étape B : Lancement du serveur de développement Vite
Pour démarrer l'application web interactive :
```bash
npm run dev
```
L'application web sera disponible sur `http://localhost:5173`. Grâce à la configuration du proxy dans `vite.config.ts`, toutes les requêtes vers `/audit` et `/health` sont redirigées automatiquement vers le serveur API FastAPI local (`http://localhost:8000`).

#### Étape C : Build de production
Pour compiler l'application de production :
```bash
npm run build
```

---

## Fonctionnalités Principales

*   **Dashboard Interactif** : Analyse directe de n'importe quelle vidéo YouTube en saisissant simplement son URL.
*   **Transcription et OCR Vidéo** : Traitement avancé par Azure Video Indexer pour convertir la parole en texte et extraire le texte affiché à l'écran.
*   **Vérification Intelligente des Règles (RAG)** : Recherche sémantique par rapport aux documents officiels de conformité de marque et réglementaires (directives FTC, guides d'affichage, etc.).
*  **Rapports Structurés** : Visualisation claire des infractions avec niveaux de sévérité (`CRITICAL`, `MAJOR`, `WARNING`), description de la violation, et conseils de correction.
*   **Analyses & Rapports (Analytics)** : Statistiques globales sur les infractions fréquentes, taux de réussite/échec des audits passés.
*   **Gestion d'Historique & Paramètres** : Sauvegarde locale de vos sessions d'audits précédents et gestion du thème (clair/sombre) ainsi que de la langue de l'interface.
