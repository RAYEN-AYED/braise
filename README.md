# Braise — Le service, sans le chaos

Projet vitrine du 2 décembre 2026 : un tableau de bord pour restaurant qui réunit la salle, la cuisine, la carte et les chiffres sur un seul écran (données fictives).

## Ouvrir
Double-cliquez sur `index.html`. Aucun serveur, aucune connexion ni clé API n'est nécessaire (les polices sont incluses dans `fonts.css`).

## Fonctions
- **Plan de salle** : 17 tables réparties en trois zones (salle, terrasse, comptoir), statut en couleur, filtre par zone et légende avec compteurs.
- **Fiche table** : clic sur une table pour voir les clients et changer le statut (libre, réservée, occupée, addition) ou la libérer.
- **Placement des réservations** : glissez une réservation sur une table libre, ou touchez « Placer » puis la table (sur mobile et au clavier). Les tables trop petites ou déjà prises sont refusées.
- **Cuisine** : tickets en colonnes (à préparer, en cuisine, prêt), glisser-déposer ou bouton « Avancer », minuteur et alerte de retard.
- **Carte** : onglets par catégorie (flèches du clavier), recherche sans tenir compte des accents, filtres végétarien et sans gluten, plat marqué « épuisé » en un geste.
- **Nouvelle réservation** : formulaire validé (nom, téléphone, heure, couverts) qui met à jour la liste et les indicateurs.
- **Chiffres** : graphique animé de la semaine (chiffre d'affaires ou couverts) avec infobulle, top des plats.
- **Thème clair / sombre** mémorisé, version mobile complète, navigation au clavier, animations réduites si le système le demande.

## Tests
```
pip install playwright
python -m playwright install chromium
python tests/test_e2e.py
```
27 scénarios lancés en desktop (1440×900) et en mobile (390×844). Résultats : `tests/RESULTATS.md`.
