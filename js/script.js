// Global variables
let cf // Current folder
let songsF = [] // Songs array for current folder
let audio = new Audio() // Main audio element

// Playlists data embedded directly in the script
const playlistsData = {
    "playlists": [
        {
            "name": "Abhijeet B",
            "cover": "songs/Abhijeet B/cover.jpg",
            "songs": [
                "Baadshah o Baadshah",
                "Ole Ole"
            ]
        },
        {
            "name": "Kishore Kumar",
            "cover": "songs/Kishore Kumar/cover.jpg",
            "songs": [
                "Neele Neele Ambar Par",
                "Zindagi Ek Safar"
            ]
        },
        {
            "name": "Kumar Sanu",
            "cover": "songs/Kumar Sanu/cover.jpg",
            "songs": [
                "Chura Ke Dil Mera",
                "Tujhe Dekha To"
            ]
        },
        {
            "name": "SP Balasubrahmanyam",
            "cover": "songs/SP Balasubrahmanyam/cover.jpg",
            "songs": [
                "Mere Rang Mein Rangne Wali",
                "Pehla Pehla Pyar Hai"
            ]
        },
        {
            "name": "Udit Narayan",
            "cover": "songs/Udit Narayan/cover.jpg",
            "songs": [
                "Main Yahaan Hoon",
                "Mehndi Laga Ke Rakhna"
            ]
        },
        {
            "name": "Vinod Rathod",
            "cover": "songs/Vinod Rathod/cover.jpg",
            "songs": [
                "Ae Mere Humsafar",
                "Koi Na Koi H Chaheye"
            ]
        }
    ]
}

// Utility function to convert seconds to MM:SS format
function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00";
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(remainingSeconds).padStart(2, '0');

    return `${formattedMinutes}:${formattedSeconds}`;
}

// Play a song from the current folder
const playSong = (song) => {
    let cs = `songs/${cf}/${song}.mp3`
    audio.src = cs
    audio.play()
    document.querySelector(".play").src = "img/pause.svg"
    document.querySelector(".playbar-content .name").innerText = song
}

// Display songs from a specific playlist
function getSongs(playlistName) {
    cf = playlistName
    songsF = []

    document.querySelector(".list").innerHTML = ""

    // Find the playlist in the data
    const playlist = playlistsData.playlists.find(p => p.name === playlistName)

    if (playlist && playlist.songs) {
        songsF = playlist.songs

        // Display each song
        playlist.songs.forEach(song => {
            document.querySelector(".list").innerHTML += `<div class="song">
                    <img src="img/music.svg" alt="">
                    <div class="info">${song}</div>
                </div>`
        })

        // Add click listeners to each song
        Array.from(document.getElementsByClassName("song")).forEach(e => {
            e.addEventListener("click", async item => {
                playSong(e.querySelector(".info").innerText)
            })
        })
    }
}

// Load and display all playlists
function getAlbums() {
    // Display each playlist as a card
    playlistsData.playlists.forEach(playlist => {
        document.querySelector(".playlists").innerHTML += `<div class="card">
                <img src="${playlist.cover}" alt="${playlist.name}">
                <div class="name">${playlist.name}</div>
            </div>`
    })

    // Add click listeners to each card to load songs
    Array.from(document.getElementsByClassName("card")).forEach(e => {
        e.addEventListener("click", async item => {
            getSongs(e.querySelector(".name").innerText)
        })
    })
}

async function main() {
    getAlbums()

    // Play/Pause button
    document.querySelector(".play").addEventListener("click", () => {
        if (audio.src !== "") {
            if (audio.paused) {
                audio.play()
                document.querySelector(".play").src = "img/pause.svg"
            }
            else {
                audio.pause()
                document.querySelector(".play").src = "img/play.svg"
            }
        }
    })

    // Previous song button
    document.querySelector(".prev").addEventListener("click", () => {
        let currentSongName = audio.src.split("/").pop().replace(".mp3", "").replaceAll("%20", " ")
        let index = songsF.indexOf(currentSongName)
        if ((index - 1) >= 0) {
            audio.pause()
            playSong(songsF[index - 1])
        }
    })

    // Next song button
    document.querySelector(".next").addEventListener("click", () => {
        let currentSongName = audio.src.split("/").pop().replace(".mp3", "").replaceAll("%20", " ")
        let index = songsF.indexOf(currentSongName)
        if ((index + 1) < songsF.length) {
            audio.pause()
            playSong(songsF[index + 1])
        }
    })

    // Update time and seekbar as audio plays
    audio.addEventListener("timeupdate", () => {
        // If no audio source or duration is invalid, show blank time
        if (!audio.src || isNaN(audio.duration)) {
            document.querySelector(".playbar-content .time").innerHTML = "&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;";
            document.querySelector(".seekbar").style.background = "linear-gradient(to right, #1db954 0%, #1db954 0%, #404040 0%, #404040 100%)";
        } else {
            // When song ends, change play button to pause icon
            if (audio.currentTime == audio.duration) {
                document.querySelector(".play").src = "img/play.svg"
            }

            // Update time display, seekbar value, and seekbar color
            const progress = (audio.currentTime / audio.duration) * 100;
            document.querySelector(".time").innerHTML = `${secondsToMinutesSeconds(audio.currentTime)} / ${secondsToMinutesSeconds(audio.duration)}`
            document.querySelector(".seekbar").value = progress
            // Green (#1db954) fills to progress%, gray (#404040) fills the rest
            document.querySelector(".seekbar").style.background = `linear-gradient(to right, #1db954 0%, #1db954 ${progress}%, #404040 ${progress}%, #404040 100%)`;
        }
    })

    // Seekbar drag functionality
    const seekbar = document.querySelector(".seekbar");

    let isDragging = false; // Track if user is dragging the seekbar

    // Update seekbar position, audio time, and color
    const updateSeekbar = (e) => {
        const rect = seekbar.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const width = rect.width;
        // Clamp percentage between 0-100 to prevent going out of bounds
        const percent = Math.max(0, Math.min(100, (clickX / width) * 100));

        // Update seekbar value first (moves the thumb), then update audio time
        seekbar.value = percent;
        audio.currentTime = (percent / 100) * audio.duration;
        // Update seekbar color to match new position
        seekbar.style.background = `linear-gradient(to right, #1db954 0%, #1db954 ${percent}%, #404040 ${percent}%, #404040 100%)`;
    };

    // Start dragging when user clicks on seekbar
    seekbar.addEventListener("pointerdown", (e) => {
        isDragging = true;
        e.preventDefault(); // Prevent default slider behavior
        updateSeekbar(e);
    });

    // Continue updating while dragging
    document.addEventListener("pointermove", (e) => {
        if (isDragging) {
            e.preventDefault(); // Prevent default behavior during drag
            updateSeekbar(e);
        }
    });

    // Stop dragging when user releases
    document.addEventListener("pointerup", () => {
        isDragging = false;
    });

    // Home button - reset everything to initial state
    document.querySelector(".home").addEventListener("click", () => {
        cf = "";
        songsF = [];
        document.querySelector(".list").innerHTML = "";

        // Stop and reset audio
        audio.pause();
        audio.currentTime = 0;
        audio.removeAttribute("src"); // Clear audio source

        // Reset UI elements
        document.querySelector(".play").src = "img/play.svg";
        document.querySelector(".playbar-content .name").innerText = "";
        document.querySelector(".seekbar").value = 0;
    });
}

main()