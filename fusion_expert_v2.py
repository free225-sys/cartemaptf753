import json
import os

def fusionner_avec_priorite():
    # 1. Charger le nouveau fichier map.geojson (Source Prioritaire)
    if not os.path.exists('map.geojson'):
        print("Erreur : Le fichier map.geojson est introuvable.")
        return
    
    with open('map.geojson', 'r', encoding='utf-8') as f:
        map_data = json.load(f)

    print(f"🔄 Traitement de {len(map_data['features'])} entités depuis map.geojson...")

    for feature in map_data['features']:
        props = feature['properties']
        
        # Standardisation des propriétés pour le design de luxe
        # On s'assure que les clés correspondent à ce que le JS attend
        numero = props.get('numero_lot') or props.get('Text') or "N/A"
        surface = props.get('superficie') or "N/A"
        ilot = props.get('ilot') or "N/A"
        statut = props.get('statut') or "Disponible"

        # Nettoyage sémantique du statut pour le design
        statut_clean = statut.upper()
        if "PAS A VENDRE" in statut_clean or "VENDU" in statut_clean:
            final_statut = "Vendu"
        else:
            final_statut = "Disponible"

        # Mise à jour des propriétés
        feature['properties'] = {
            "numero_lot": numero,
            "superficie": surface,
            "ilot": ilot,
            "statut": final_statut,
            "statut_affichage": statut, # On garde le texte original pour la popup
            "style_type": "luxury"
        }

    # Sauvegarde du nouveau Master Plan
    with open('plan_final_enrichi.geojson', 'w', encoding='utf-8') as f:
        json.dump(map_data, f, ensure_ascii=False, indent=2)

    print("✅ Le fichier 'plan_final_enrichi.geojson' a été mis à jour avec les données de map.geojson.")

if __name__ == "__main__":
    fusionner_avec_priorite()