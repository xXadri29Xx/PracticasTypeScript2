import { Router } from "express";
import { getDB } from "./mongodb"
import { Collection, ObjectId } from "mongodb";

const router = Router();
const coleccion = () => getDB().collection("BeatlesAlbums");

router.get("/", async (req, res) =>{
    try{
        const albums = await coleccion().find().toArray();
        res.json(albums);
    }catch(err){
        res.status(404).json({error: "No hay mamí"})
    }
})

router.post("/", async (req, res)=>{
    try {
        const result = await coleccion().insertOne(req.body);
        const idCreado = result.insertedId;
        const resultObject = await coleccion().findOne({_id: idCreado});
        res.status(201).json(resultObject);
    } catch (error) {
        res.status(404).json({error: "No has creado na"})
    }
})

router.get("/:id", async (req, res)=>{
    try {
        const album = await coleccion().findOne({_id: new ObjectId(req.params.id)});
        album ? res.json(album) : res.status(404).json({message: "No existe album con dicho id"});
    } catch (err) {
        res.status(404).json({error: "La liaste"})
    }
})

router.put("/:id", async(req, res)=>{
    try {
        const result = await coleccion().updateOne(
            {_id: new ObjectId(req.params.id)},
            {$set: req.body}
        );
        res.json(result);
    } catch (err) {
        res.status(404).json({error: "No se actualizó na"})
    }
})

router.delete("/:id", async(req, res)=>{
    try {
        const result = await coleccion().deleteOne(
            {_id: new ObjectId(req.params.id)}
        );
        result && res.status(500).json({message: "Objeto con id " + req.params.id + "eliminado"}); //Ejemplo result siempre devuelve algo
    } catch (err) {
        res.status(404).json({error: "No se eliminó na"})
    }
})

export default router;
