# Temps de charge

[Read in English](README.md)

Temps de charge estime le temps nécessaire pour atteindre votre objectif de recharge à domicile et à quelle heure votre véhicule sera prêt si vous commencez maintenant. Choisissez une marque, un modèle et une version pour préremplir les caractéristiques du véhicule, ou choisissez **Personnalisé** pour les saisir dans les **Réglages avancés**.

<img src="docs/screenshot.png" width="390" alt="Calculatrice sur mobile, qui estime à 2 h 48 le temps de charge d’une BMW i4 de 38 % à 80 %">

## Utiliser la calculatrice

1. **Essayer la [démo GitHub Pages](https://sdaoudi.github.io/ev-charge-time/).** Ouvrez le site avec une connexion Internet pour charger l’application. Un navigateur compatible permet de l’installer comme application web ou de l’ajouter à l’écran d’accueil. Une fois l’application mise en cache par le navigateur, vous pouvez la rouvrir hors connexion.
2. **Ouvrir les fichiers d’un ZIP sur Windows, macOS ou Linux.** Sur le [dépôt GitHub](https://github.com/sdaoudi/ev-charge-time), choisissez **Code → Download ZIP**. Décompressez l’archive, ouvrez le dossier extrait, puis double-cliquez sur `index.html`. La calculatrice fonctionne depuis le disque sans connexion Internet. L’installation dans le navigateur et la mise en cache hors ligne de l’application web nécessitent la version hébergée.
3. **Héberger l’application.** Lancez l’image publiée sur GitHub Container Registry, puis ouvrez `http://localhost:8080`.

   ```sh
   docker run --rm -p 8080:8080 ghcr.io/sdaoudi/ev-charge-time:latest
   ```

   Vous pouvez aussi servir les fichiers avec n’importe quel serveur statique, sans étape de compilation. Utilisez HTTPS sur un hôte public pour activer la mise en cache hors ligne.

## Comment la durée est estimée

- **Puissance en courant alternatif (kW)** = nombre de phases × tension par phase × ampérage par phase ÷ 1 000, dans la limite de la puissance du chargeur embarqué.
- **Énergie à ajouter (kWh)** = capacité utile de la batterie × (objectif − pourcentage actuel) ÷ 100. Si la batterie a déjà atteint ou dépassé l’objectif, la durée restante est nulle.
- **Durée (en heures)** = énergie à ajouter ÷ (puissance × rendement de charge). Le rendement vaut 90 % par défaut. L’heure de fin estimée correspond à l’heure actuelle plus cette durée.

La calculatrice se limite à la recharge domestique en courant alternatif et suppose que la puissance et le rendement restent constants. La température de la batterie, le partage de puissance et le ralentissement en fin de charge peuvent modifier la durée réelle. Vérifiez les caractéristiques dans le catalogue, surtout si l’application les indique comme estimées.

## Données des véhicules et licences

Le catalogue provient d’[OpenEV Data](https://github.com/open-ev-data/open-ev-data-dataset) avec des [corrections locales](vehicle-corrections.json). Les données et l’extrait utilisé dans les tests sont distribués sous [CDLA-Permissive-2.0](LICENSE-OPENEVDATA.txt). Le code de l’application est sous [licence MIT](LICENSE).

Les corrections du nombre de phases des Tesla concernent le marché affiché dans la liste des versions. Pour les Model 3, S, X et Y corrigées localement, elles correspondent à la configuration européenne du chargeur embarqué. Pour le Cybertruck, elles correspondent à la configuration monophasée américaine. La capacité utile de la batterie de la Model Y Standard RWD européenne est estimée à 60 kWh.

[Chargeurs embarqués selon Tesla France](https://www.tesla.com/fr_fr/support/charging/onboard-charger) · [Puissances de recharge selon Tesla aux États-Unis](https://www.tesla.com/support/charging/wall-connector/) · [Caractéristiques de la Model Y RWD selon EV Database](https://ev-database.org/car/3362/Tesla-Model-Y-RWD)

Temps de charge est un projet indépendant sans affiliation avec Tesla, Inc. ni avec un autre constructeur automobile.

Consultez le [guide de contribution](CONTRIBUTING.md) pour ajouter ou corriger un véhicule ou régénérer la capture d’écran.
