import axios from "axios";

const getSongs = async (req, res) => {
    try {
        const response = await axios.get(`https://api.jamendo.com/v3.0/tracks/?client_id=68e8387e&format=jsonpretty&limit=15`);
        const data = response.data;
        return res.status(200).json(data);
    } catch (error) {
        console.error(error.message);
        return res.status(500).json({message:error.message});
    }
};

const getPlaylistByTag = async(req,res) => {
    try {
        const tag = (req.params.tag || req.query.tag || "").toString().trim();
        if(!tag) return res.status(400).json({message:"Missing Tag parameters."});

        const limit = parseInt(req.query.limit ?? "10", 10) || 10;
        const client_id = "68e8387e";
        const params= {
            client_id: client_id,
            format: "jsonpretty",
            tags: tag,
            limit,
        };

        const response = await axios.get("https://api.jamendo.com/v3.0/tracks",{params,});

        return res.status(200).json(response.data);
    } catch (error) {
        console.error("getPlaylistByTag error", error?.response?.data ?? error.message ?? error);
        return res.status(500).json({message:"Failed to fetch."});
    }
};

const toggleFavorite = async(req,res)=> {
    try {
        const user = req.user;
        const song = req.body.song;

        const exists = user.favorites.find((fav)=> fav.id == song.id);

        if(exists) {
            user.favorites = user.favorites.filter((fav)=> fav.id != song.id);
        } else {
            user.favorites.push(song);
        }

        await user.save();
        return res.status(200).json(user.favorites);
    } catch (error) {
        console.error(error.message);
        return res.status(400).json({message:"Favorites not added,something went wrong "});
    }
};

export { getSongs, getPlaylistByTag, toggleFavorite };