import React, { useState, useRef, useEffect } from "react";
import "./style/style.css";
import { IoIosRepeat, IoIosShuffle } from "react-icons/io";
import { MdOutlineSkipPrevious, MdOutlineSkipNext } from "react-icons/md";
import { FaPlay, FaPause } from "react-icons/fa";
import { LuRepeat1 } from "react-icons/lu";
import imgSrc from "../assets/default.png";
import MusicList from './Musiclist';
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const Musicelement = () => {
  const audioRef = useRef(new Audio());
  const [isHovered, setisHovered] = useState(false);
  const [musicDetails, setmusicDetails] = useState(null);
  const [isplay, setisPlay] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [musicListdata, setMusicListdata] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isrep, setisRep] = useState(false);

  const handleDragOver = (event) => {
    event.preventDefault();
    setisHovered(true);
  };
  const handleDragLeave = () => {
    setisHovered(false);
  };
  const handleDrop = (event) => {
    setisHovered(false);
    let file = event.dataTransfer.files[0];
    if (file && file.type === "audio/mpeg") {
      uploadAudio(file);
    } else {
      alert("please choose and audio file");
    }
  };

  const uploadAudio = async (file) => {
    try {
      let formdata = new FormData();
      formdata.append("mp3file", file);

      const response = await fetch(`${API_BASE_URL}/uploadsong`, {
        method: "POST",
        body: formdata,
      });

      if (response.ok) {
        const data = await response.json();
        setmusicDetails(data);
        const fileSegment = encodeURIComponent(data.filename || data.title);
        audioRef.current.src = `${API_BASE_URL}/uploads/${fileSegment}`;
        fetchList();
      } else {
        const errData = await response.json().catch(() => ({}));
        alert(errData.error || "Upload failed");
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handlePlay = () => {
    if (audioRef.current.paused) {
      audioRef.current.play();
      setisPlay(true);
    } else {
      audioRef.current.pause();
      setisPlay(false);
    }
  };

  const formatTime = (time) => {
    if (!Number.isFinite(time) || time < 0) return "00:00";
    const min = Math.floor(time / 60);
    const sec = Math.floor(time % 60);

    return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  const handleProgress = (e) => {
    if (!audioRef.current.duration) return;
    let progress = e.currentTarget;
    let clickedPos = e.clientX - progress.getBoundingClientRect().left;
    let progressWidth = progress.clientWidth;
    let seekTime = (clickedPos / progressWidth) * audioRef.current.duration;
    audioRef.current.currentTime = seekTime;
  };

  const fetchList = async () => {
    try {
      let getApi = await fetch(`${API_BASE_URL}/getItem`);
      let res = await getApi.json();
      setMusicListdata(res);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    const onLoadedMetadata = () => setDuration(audio.duration);
    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onEnded = () => setisPlay(false);

    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);
    fetchList();

    return () => {
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
    };
  }, []);

  const selectedSong = (clickedSong) => {
    if (!clickedSong) return;
    let audiourl = `${API_BASE_URL}/uploads/${encodeURIComponent(clickedSong.audioName)}`;

    audioRef.current.src = audiourl;
    audioRef.current.play();

    setisPlay(true);
    setmusicDetails({
      ...clickedSong,
      title: clickedSong.audioFileName || clickedSong.audioName,
    });
  };


  const nextPlay = () => {
    if (!Array.isArray(musicListdata) || musicListdata.length === 0) return;
    const nextSong = (currentIndex + 1) % musicListdata.length;
    setCurrentIndex(nextSong);
    selectedSong(musicListdata[nextSong]);
  };
  const prevPlay = () => {
    if (!Array.isArray(musicListdata) || musicListdata.length === 0) return;
    const prevSong = (currentIndex - 1 + musicListdata.length) % musicListdata.length;
    setCurrentIndex(prevSong);
    selectedSong(musicListdata[prevSong]);
  };


  const toggleRepeat = () => {
    setisRep(!isrep);
  }


  useEffect(() => {
    audioRef.current.loop = isrep;
  }, [isrep])

  return (
    <div className="musicelement">
      <div
        className={`song_picture ${isHovered ? "hoverd" : ""}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {musicDetails && (
          <img
            src={
              musicDetails.picture
                ? `data:image/jpeg;base64,${musicDetails.picture}`
                : imgSrc
            }
            alt="coder"
          />
        )}
      </div>

      <div className="progress">
        <div className="time">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>

        <div className="progress_bar" onClick={handleProgress}>
          <div
            className="progress_line"
            style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
          ></div>
        </div>
      </div>

      <div className="song_detail">
        <marquee behavior="" direction="">
          {musicDetails && musicDetails.title}
        </marquee>

        <p>{musicDetails && musicDetails.artist}</p>
      </div>

      <div className="controls">
        <button onClick={toggleRepeat}>
          {isrep ? <LuRepeat1 /> : <IoIosRepeat />}
        </button>

        <div className="control_btn">
          <button onClick={prevPlay}>
            <MdOutlineSkipPrevious />
          </button>
          <button className="play_" onClick={handlePlay}>
            {" "}
            {isplay ? <FaPause /> : <FaPlay />}
          </button>
          <button onClick={nextPlay}>
            <MdOutlineSkipNext />
          </button>
        </div>

        <button>
          <IoIosShuffle />
        </button>
      </div>
      <MusicList musicListdata={musicListdata} selectedSong={selectedSong} />
    </div>
  );
};

export default Musicelement;
