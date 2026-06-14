import express from "express";
import {protect} from "../middleware/authMiddleware.js";
import { getSongs, getPlaylistByTag, toggleFavorite } from "../controllers/songController.js";

const songRouter = express.Router();

songRouter.get("/", getSongs);
songRouter.get("/playlistByTag/:tag", getPlaylistByTag);
songRouter.post("/favorite", protect, toggleFavorite);
songRouter.get("/favorites", protect, (req,res)=> {
    res.json(req.user.favorites);
});

export default songRouter;