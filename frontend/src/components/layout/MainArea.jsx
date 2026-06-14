import React from "react";

import Auth from "../auth/Auth";
import Playlist from "../player/Playlist";
import SearchBar from "../search/SearchBar";
import SongList from "../player/SongList";
import SongGrid from "../songs/SongGrid";

import "../../css/mainArea/MainArea.css";
import { useSelector } from "react-redux";

const MainArea = ({ view, currentIndex, onSelectSong, onSelectFavorite ,onSelectTag, songsToDisplay ,setSearchSongs}) => {

  const auth = useSelector((state)=>state.auth);

  return (
    <div className="mainarea-root">
      <div className="mainarea-top">
        <Auth />
        {view === "home" && <Playlist onSelectTag={onSelectTag} />}
        {view === "search" && <SearchBar setSearchSongs={setSearchSongs}/>}
      </div>

      <div className="mainarea-scroll">
        {(view === "home" || view === "search") && <SongList songs={songsToDisplay} onSelectSong={onSelectSong} currentIndex={currentIndex}/>}

        {view === "favorite" && <SongGrid songs={auth.user?.favorites || []} onSelectFavorite={onSelectFavorite}/>}
      </div>
    </div>
  );
};

export default MainArea;
