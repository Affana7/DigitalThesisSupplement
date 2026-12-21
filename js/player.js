document.addEventListener("DOMContentLoaded", function () {

  console.log("player.js loaded");
  console.log("Vimeo API:", typeof Vimeo);
  console.log("Player container:", document.getElementById("efficiencyPlayer"));
  console.log("Buttons:", document.querySelectorAll(".efficiency-option").length);

  // Vimeo videos and captions
  const efficiencyVideos = [
    {
      id: "1251341640",
      title: "Total efficiency",
      el: "Συνολική Απόδοση",
      en: "Total efficiency"
    },
    {
      id: "1251341779",
      title: "Shading efficiency",
      el: "Απόδοση σκίασης",
      en: "Shading efficiency"
    },
    {
      id: "1251341643",
      title: "Blocking efficiency",
      el: "Απόδοση εμποδισμού",
      en: "Blocking efficiency"
    },
    {
      id: "1251341682",
      title: "Cosine efficiency",
      el: "Απόδοση συνημιτόνου",
      en: "Cosine efficiency"
    },
    {
      id: "1251341753",
      title: "Intercept efficiency",
      el: "Απόδοση αναχαίτισης",
      en: "Intercept efficiency"
    }
  ];

  const container = document.getElementById("efficiencyPlayer");
  const buttons = document.querySelectorAll(".efficiency-option");

  const captionEL = document.getElementById("efficiencyCaptionEL");
  const captionEN = document.getElementById("efficiencyCaptionEN");

  if (!container || !window.Vimeo) {
    console.error("Efficiency container or Vimeo API not found.");
    return;
  }

  if (!captionEL || !captionEN || buttons.length !== efficiencyVideos.length) {
    console.error("Efficiency HTML elements are missing or mismatched.");
    return;
  }

  // Create Vimeo iframe
  const iframe = document.createElement("iframe");

  iframe.src =
    "https://player.vimeo.com/video/" +
    efficiencyVideos[0].id +
    "?dnt=1&autoplay=1&muted=1&loop=0&title=0&byline=0&portrait=0&controls=1";

  iframe.title = efficiencyVideos[0].title;
  iframe.allow = "autoplay; fullscreen; picture-in-picture";
  iframe.setAttribute("allowfullscreen", "");

  container.appendChild(iframe);

  // Initialize Vimeo player
  const player = new Vimeo.Player(iframe);

  let currentIndex = 0;
  let changingVideo = false;

  // Update interface
  function updateInterface(index) {

    const selected = efficiencyVideos[index];

    buttons.forEach(function (button, i) {
      button.classList.toggle("active", i === index);
    });

    captionEL.textContent = selected.el;
    captionEN.textContent = selected.en;

    iframe.title = selected.title;
  }

  // Select efficiency
  function selectEfficiency(index) {

    if (changingVideo || index < 0 || index >= efficiencyVideos.length) {
      return;
    }

    changingVideo = true;
    currentIndex = index;

    updateInterface(index);

    player.loadVideo(efficiencyVideos[index].id)
      .then(function () {
        return player.play();
      })
      .catch(function (error) {
        console.error("Vimeo playback error:", error);
      })
      .finally(function () {
        changingVideo = false;
      });
  }

  // Manual selection
  buttons.forEach(function (button) {

    button.addEventListener("click", function () {
      selectEfficiency(Number(button.dataset.index));
    });

  });

  // Automatic transition
  player.on("ended", function () {

    if (changingVideo) return;

    const nextIndex =
      (currentIndex + 1) % efficiencyVideos.length;

    selectEfficiency(nextIndex);

  });

  // Initial state
  updateInterface(0);

});
