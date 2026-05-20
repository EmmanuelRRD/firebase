const express = require('express')
const admin = require('firebase-admin')
const path = require('path')

// 1.- Iniciar firebase 
const serviceAccount = require("./firekey.json");

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
});

console.log("Firebase inicializado correctamente.");

const db = admin.firestore();
const app = express();
const COLECCION = "tareas";

app.get("/", (_req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
})

app.get("/tareas", async (_req, res) => {
    try {
        const snap = await db.collection(COLECCION).get();

        const tareas = snap.docs.map(doc => ({
            id: doc.id,
            ...doc.data() 
        }));

        res.json(tareas);
    } catch (err) {
        console.error("ERROR:", err);
        res.status(500).json({
            error: err.message
        });
    }
});

app.get("/tareas/:id", async (req, res) => {
    try {
        const doc = await db.collection(COLECCION).doc(req.params.id).get();

        if (!doc.exists) {
            return res.status(404).json({ error: "No encontrada" });
        }
        
        res.json({ id: doc.id, ...doc.data() });
    } catch (err) {
        console.error("ERROR:", err);
        res.status(500).json({ error: err.message });
    }
});

app.listen(4000, () => console.log("Servidor en http://localhost:4000"));