from batdetect2 import BatDetect2API

# Un de tes fichiers
FICHIER = r"C:\Users\Grand\Desktop\Entreprise école\Data TMN\Data opensource\EPFU\EPFU-33368.wav"

api = BatDetect2API.from_checkpoint()
prediction = api.process_file(FICHIER)

print("Nombre de detections :", len(prediction.detections))

if prediction.detections:
    d = prediction.detections[0]
    print("\n--- TYPE ---")
    print(type(d))
    print("\n--- CONTENU ---")
    print(d)
    print("\n--- ATTRIBUTS ---")
    print([a for a in dir(d) if not a.startswith("_")])
