"""
Prepare les annotations pour entrainer BatDetect2.

Ce que fait ce programme :
1. Passe dans chaque dossier d'espece (EPFU, LABO, ...)
2. Trouve les cris avec le modele de base
3. Colle le nom du dossier comme espece de chaque cri
4. Ecrit un fichier .json par audio (80% train / 20% val)
5. Ecrit les fichiers dataset YAML
"""
import json
import random
import shutil
from pathlib import Path

import soundfile as sf
from batdetect2 import BatDetect2API

# ====== A MODIFIER SI BESOIN ======
DOSSIER_DONNEES = Path(r"C:\Users\Grand\Desktop\Entreprise école\Data TMN\Data opensource")
DOSSIER_SORTIE = Path(r"C:\Users\Grand\Desktop\Entreprise école\Data TMN\Data prepare")
ESPECES = ["EPFU", "LABO", "LACI", "LANO", "MYLE", "MYLU", "MYSE", "PESU"]
SEUIL = 0.5          # score minimum pour garder un cri
PART_TRAIN = 0.8     # 80% entrainement, 20% validation
# ==================================

random.seed(42)

audio_out = DOSSIER_SORTIE / "audio"
ann_train = DOSSIER_SORTIE / "annotations_train"
ann_val = DOSSIER_SORTIE / "annotations_val"
for d in (audio_out, ann_train, ann_val):
    d.mkdir(parents=True, exist_ok=True)

api = BatDetect2API.from_checkpoint()

resume = {}

for espece in ESPECES:
    dossier = DOSSIER_DONNEES / espece
    fichiers = sorted(dossier.glob("*.wav"))
    random.shuffle(fichiers)
    n_train = int(len(fichiers) * PART_TRAIN)
    total_cris = 0
    sans_cri = 0

    print(f"\n=== {espece} : {len(fichiers)} fichiers ===")

    for i, fichier in enumerate(fichiers):
        est_train = i < n_train

        # REPRISE : si deja fait, on saute
        nom_json = fichier.name + ".json"
        if (ann_train / nom_json).exists() or (ann_val / nom_json).exists():
            continue

        # Copie l'audio dans un dossier unique
        destination = audio_out / fichier.name
        if destination.exists() and destination.stat().st_size != fichier.stat().st_size:
            print("ATTENTION : meme nom de fichier dans 2 dossiers :", fichier.name)
        shutil.copy2(fichier, destination)

        duree = "?"
        try:
            info = sf.info(str(fichier))
            duree = info.frames / info.samplerate

            prediction = api.process_file(str(fichier))
        except Exception as e:
            message = (f"{fichier} | duree={duree} s | "
                       f"taille={fichier.stat().st_size} octets | erreur={type(e).__name__}: {e}")
            print("FICHIER SAUTE :", message)
            with open(DOSSIER_SORTIE / "erreurs.txt", "a", encoding="utf-8") as f:
                f.write(message + "\n")
            destination.unlink(missing_ok=True)
            continue

        annotations = []
        for det in prediction.detections:
            if float(det.detection_score) < SEUIL:
                continue
            debut, f_bas, fin, f_haut = det.geometry.coordinates
            annotations.append({
                "start_time": float(debut),
                "end_time": float(fin),
                "low_freq": float(f_bas),
                "high_freq": float(f_haut),
                "class": espece,
                "individual": "-1",
                "event": "Echolocation",
            })

        total_cris += len(annotations)
        if not annotations:
            sans_cri += 1

        contenu = {
            "id": fichier.name,
            "annotated": True,
            "duration": duree,
            "issues": False,
            "time_exp": 1,
            "class_name": espece,
            "notes": "pre-annote automatiquement",
            "annotation": annotations,
        }

        dossier_ann = ann_train if est_train else ann_val
        with open(dossier_ann / (fichier.name + ".json"), "w", encoding="utf-8") as f:
            json.dump(contenu, f, ensure_ascii=False, indent=2)

    resume[espece] = (len(fichiers), total_cris, sans_cri)

# ---- YAML (a comparer avec example_data/dataset.yaml du depot batdetect2) ----
def ecrire_yaml(nom_fichier, nom, dossier_ann):
    texte = f"""name: {nom}
description: Donnees TMN pre-annotees
sources:
  - format: batdetect2
    name: {nom}
    description: Donnees TMN pre-annotees
    audio_dir: {audio_out.as_posix()}
    annotations_dir: {dossier_ann.as_posix()}
"""
    (DOSSIER_SORTIE / nom_fichier).write_text(texte, encoding="utf-8")

ecrire_yaml("train_dataset.yaml", "train_tmn", ann_train)
ecrire_yaml("val_dataset.yaml", "val_tmn", ann_val)

print("\n\n===== RESUME =====")
print(f"{'Espece':8} {'Fichiers':>9} {'Cris':>8} {'Sans cri':>9}")
for esp, (nf, nc, sc) in resume.items():
    print(f"{esp:8} {nf:>9} {nc:>8} {sc:>9}")
print("\nTermine. Resultats dans :", DOSSIER_SORTIE)
