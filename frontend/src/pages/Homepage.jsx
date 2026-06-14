import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Footer from "../components/layout/Footer.jsx";
import SideMenu from "../components/layout/SideMenu.jsx";
import MainArea from "../components/layout/MainArea.jsx";
import "../css/pages/HomePage.css";
import axios from "axios";
import useAudioPlayer from "../hooks/useAudioPlayer.js";
import Modal from "../components/common/Modal.jsx";
import EditProfile from "../components/auth/editProfile.jsx";

const Homepage = () => {
  const [view, setView] = useState("home");
  const [songs, setSongs] = useState([]);
  const [searchSongs, setSearchSongs] = useState([]);
  const [openEditProfile, setOpenEditProfile] = useState(false);
  const auth = useSelector((state)=> state.auth);

  const songsToDisplay = view === "search" ? searchSongs : songs;

  const {audioRef, 
    currentIndex, 
    currentSong, 
    currentTime, 
    isLoading, 
    isPlaying, 
    duration, 
    isMuted, 
    loopEnabled, 
    shuffleEnabled,
    playSongAtIndex,
    handleChangeSpeed,
    handleToggleLoop,
    playbackSpeed,
    volume,
    handleTogglePlay,
    handleNext,
    handlePrev,
    handleTimeUpdate,
    handleLoadedMetadata,
    handleEnded,
    handleToggleMute,
    handleToggleShuffle,
    handleChangeVolume,
    handleSeek,
  } = useAudioPlayer(songsToDisplay);

  const playerState = {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    isMuted,
    loopEnabled,
    shuffleEnabled,
    playbackSpeed,
    volume,
  };

  const playerControls = {
    playSongAtIndex,
    handleTogglePlay,
    handleSeek,
    handleNext,
    handlePrev,
  };

  const playerFeatures = {
    onToggleMute: handleToggleMute,
    onToggleLoop: handleToggleLoop,
    onToggleShuffle: handleToggleShuffle,
    onChangeSpeed: handleChangeSpeed,
    onChangeVolume: handleChangeVolume,
  };

  useEffect(()=>{
    const fetchInitialSongs = async() => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_BASE_URL}/api/songs`);
        setSongs(res.data.results || []);
      } catch (error) {
        console.error("Error while fetching the songs.", error);
        setSongs([]);
      }
    };

    fetchInitialSongs();

  }, []);

  const loadPlaylist = async(tag) => {
    if(!tag){
      console.warn("Noo tag is provided.");
      return;
    }
    try {
      const res = await axios.get(`${import.meta.env.VITE_BASE_URL}/api/songs/playlistByTag/${tag}`,);
      setSongs(res.data.results || []);
    } catch (error) {
      console.error("Failed to load playlist", error);
      setSongs([]);
    }
  };

  const handleSelectSong = (index) => {
    playSongAtIndex(index);
  };

  const handlePlayFavorite = (song) => {
    const favorites = auth.user?.favorites || [];
    if(!favorites.length) return ;

    const index = auth.user.favorites.findIndex((fav)=> fav.id === song.id);
    setSongs(auth.user.favorites);
    setView("home");

    setTimeout(()=>{
      if(index != -1) {
        playSongAtIndex(index);
      }
    },0);
  };

  return (
    <div className="homepage-root">
      <audio ref={audioRef} onTimeUpdate={handleTimeUpdate} onLoadedMetadata={handleLoadedMetadata} onEnded={handleEnded}>
        {currentSong && <source src ={currentSong.audio} type="audio/mpeg"/>}
      </audio>
      <div className="homepage-main-wrapper">
        {/* Sidebar */}
        <div className="homepage-sidebar">
          <SideMenu setView={setView} view={view} onOpenEditProfile={()=>setOpenEditProfile(true)}/>
        </div>
        {/* Main Content */}
        <div className="homepage-content">
          <MainArea view={view} currentIndex={currentIndex} onSelectSong={handleSelectSong} onSelectFavorite={handlePlayFavorite} onSelectTag={loadPlaylist} songsToDisplay={songsToDisplay} setSearchSongs={setSearchSongs}/>
        </div>
      </div>
      {/* Footer Player */}
      <Footer playerState={playerState} playerControls={playerControls} playerFeatures={playerFeatures} />

      {openEditProfile && <Modal onClose={()=> setOpenEditProfile(false)}>
        <EditProfile onClose={()=>setOpenEditProfile(false)}/>
        </Modal>}
    </div>
  );
};

export default Homepage;
