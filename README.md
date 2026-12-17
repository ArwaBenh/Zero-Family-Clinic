# Zero Family Clinic

## 1. Présentation

Zero Family Clinic est un prototype de site web qui permet de recueillir les informations d'un patient et de les consulter dans un tableau de bord destiné au clinicien.

Le projet contient deux parties principales :
- **Formulaire patient** : le patient remplit ses informations nutritionnelles et de santé.
- **Dashboard clinicien** : le clinicien consulte les informations envoyées, voit les alertes et peut importer un fichier CSV contenant les données d'activité physique du patient.

Ce projet est une démonstration. Il ne remplace pas l'avis d'un médecin ou d'un diététicien.

## 2. Technologies utilisées

- Python
- Flask
- SQLite
- HTML
- CSS
- JavaScript

## 3. Structure du projet

| Fichier | Rôle |
|---|---|
| `app.py` | Démarre le serveur Flask et gère les routes et les API. |
| `index.html` | Page du formulaire patient. |
| `script.js` | Gère les interactions et l'envoi du formulaire. |
| `clinician.html` | Page du tableau de bord du clinicien. |
| `clinician.js` | Affiche les patients, les alertes et les données CSV. |
| `style.css` | Contient le style et la mise en page du site. |
| `clinic.db` | Base de données SQLite utilisée pour stocker les soumissions. |

## 4. Installation

### Prérequis
- Python installé sur l'ordinateur.
- Un terminal, par exemple celui de VS Code.

### Installer les dépendances

Ouvrir le terminal dans le dossier du projet et exécuter :

```bash
pip install flask flask-cors
```

Si le projet contient un fichier `requirements.txt`, exécuter plutôt :

```bash
pip install -r requirements.txt
```

## 5. Lancer le projet

Dans le terminal, depuis le dossier du projet, exécuter :

```bash
python app.py
```

Le serveur Flask démarre sur les adresses locales suivantes :

- **Formulaire patient** : http://127.0.0.1:5000/
- **Dashboard clinicien** : http://127.0.0.1:5000/clinician.html

Laisser le terminal ouvert pendant l'utilisation du site. Pour arrêter le serveur, appuyer sur `Ctrl + C`.

## 6. Comment utiliser le site ?

### A. Formulaire patient

1. Ouvrir http://127.0.0.1:5000/.
2. Remplir les informations demandées.
3. Compléter les champs obligatoires. Les champs facultatifs peuvent rester vides si l'information n'est pas disponible.
4. Envoyer le formulaire.

Les informations envoyées sont enregistrées dans la base de données SQLite.

### B. Dashboard clinicien

1. Ouvrir http://127.0.0.1:5000/clinician.html.
2. Choisir un patient dans la liste.
3. Consulter les alertes affichées en premier.
4. Consulter les autres informations du patient, organisées par catégories.
5. Utiliser le lien ou le bouton de retour pour ouvrir le formulaire et ajouter un nouveau patient.

Les alertes sont des indicateurs destinés à attirer l'attention du clinicien. Elles ne constituent pas un diagnostic médical.

### C. Importer un fichier CSV (facultatif)

Le clinicien peut importer un fichier CSV contenant les données d'activité physique du patient sélectionné.

1. Sélectionner le patient concerné.
2. Cliquer sur le bouton d'importation CSV.
3. Choisir le fichier CSV.
4. Consulter les statistiques affichées : moyenne, maximum, minimum, moyennes mensuelles de pas et événements enregistrés.

L'importation est facultative : tous les patients ne disposent pas nécessairement d'un fichier d'activité.

**Important :** dans cette version du prototype, les données CSV importées sont associées au patient sélectionné uniquement dans la mémoire de la page. Elles ne sont pas conservées après le rechargement de la page. Il faut donc importer à nouveau le fichier après un refresh.

## 7. API principales

Le serveur Flask expose notamment les routes suivantes :

| Méthode | Route | Utilisation |
|---|---|---|
| `POST` | `/api/submissions` | Enregistrer une nouvelle soumission du formulaire. |
| `GET` | `/api/submissions` | Récupérer les soumissions pour le dashboard. |
| `DELETE` | `/api/submissions` | Supprimer les soumissions enregistrées. |

## 8. Limites et sécurité

- Ce projet est un prototype pédagogique, pas un outil médical validé.
- Les alertes servent uniquement à signaler des informations à vérifier par un professionnel de santé.
- Le site ne doit pas établir de diagnostic ni générer automatiquement un régime alimentaire à partir des données génétiques.
- Utiliser uniquement des données fictives pour les tests et les démonstrations.
- Ne pas publier de données personnelles ou médicales réelles sur GitHub.
- Ne jamais publier de mots de passe, de clés secrètes ou de fichiers `.env`.
- Le bouton de suppression actuel supprime toutes les soumissions ; il ne supprime pas un seul patient individuellement.

## 9. Améliorations possibles

- Ajouter la modification et la suppression individuelle des dossiers patients.
- Enregistrer durablement les fichiers CSV et les associer aux dossiers patients.
- Améliorer l'accessibilité du formulaire pour les personnes âgées.
- Ajouter un système de rendez-vous.
- Ajouter un assistant d'aide à la compréhension du formulaire, sans remplacer les conseils médicaux.
- Tester l'interface avec des utilisateurs et améliorer le parcours selon leurs retours.

---

**Zero Family Clinic — Prototype de démonstration.**
