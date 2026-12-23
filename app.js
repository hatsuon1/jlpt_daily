"use strict";
// ---------- TODO ----------
// PRIORITY ->make the card reveal the answer instead
// create review calender
  // create a seen list for the player


// ==========================

// 1. Grab DOM elements (Updated to match your HTML)

// menu modal
const DEFAULT_LEVEL = "n5";

const giveUpBtn = document.getElementById("give-up-btn")

// Menu
const menuBtn = document.getElementById("menu-btn");
const menuModal = document.getElementById("menu-modal");
const closeMenuBtn = document.getElementById("close-menu-btn");
// Menu's JLPT buttons
const radiosJlptSelection = document.querySelectorAll('input[name="jlpt"]');
const levelText = document.getElementById("level-text");

//What is guess form used for
const form = document.querySelector("#guess-form");

// feedback menu variables
const feedbackBtn = document.getElementById("feedback-btn");
const feedbackModal = document.getElementById("feedback-modal");
const fbModalCloseBtn = document.getElementById("fb-modal-close-btn");
const formFeedback = document.getElementById("feedback-form");
const feedbackResponse = document.getElementById("issue-details-response");

// Where does response go to
// responseInput disables the submit button
const responseInput = document.querySelector("#response");

// We are selecting all the line class
const lines = document.querySelectorAll(".line");

// results modal box
const resultModal = document.getElementById("result-modal");
const viewResultsBtn = document.getElementById("view-results-btn");
const modalTitle = resultModal.querySelector("h2");
const closeModalBtn = document.getElementById("close-modal-btn");

// supabase variables to send information
const supabaseUrl = 'https://rpzelcmngnmabfvusioe.supabase.co';
const supabaseKey = 'sb_publishable_2zK9QHV7GGj6KPQosH6Akg_eSWyM9JM';
const db = supabase.createClient(supabaseUrl, supabaseKey);


// 2. Store the daily word and guess counter at the top level
let todaysWord = null;
let counter = 0;

// for supabase
async function submitReport(feedback) {
  const { error } = await db
    .from('feedback')
    .insert([
      { 
        question_id: todaysWord.id,  
        jlpt_level: todaysWord.level, 
        ja_word: todaysWord.word, 
        en_translation: todaysWord.meanings, 
        feedback: feedback
      }
    ]);

  if (error) {
    alert('Failed to send report.');
    console.error(error);
  } else {
    alert('Thanks! Report saved to database.');
  }
}


// 3. Load the daily word and update the page
async function loadDailyWord(level) {

  // resetting all variables for each jlpt level
  giveUpBtn.style.visibility = "hidden";
  document.getElementById("response").value = "";
  responseInput.disabled = false;
  viewResultsBtn.hidden = true;
  counter = 0;


  for (const line of lines) {
    line.textContent = "";
    line.style.backgroundColor = "#fff"
  }

  const address = "/jlpt_daily/data/json/words/";
  const extension = ".json";

  const res = await fetch(address + level + extension);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const words = await res.json();

  const startDate = new Date(2026, 0, 1); 
  const today = new Date();
  startDate.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);


  const msPerDay = 1000 * 60 * 60 * 24;
  const daysElapsed = Math.round((today - startDate) / msPerDay);

  const wordIndex = daysElapsed % words.length;
  todaysWord = words[wordIndex];

  console.log(todaysWord);

  levelText.textContent = todaysWord.level;

  document.getElementById("change-text").textContent = todaysWord.meanings.join(",\n");
  document.getElementById("example-text1").textContent = todaysWord.examples[0].en;
  document.getElementById("example-text2").textContent = todaysWord.examples[1].en;
  
}


// ===================================================
// RESETING ALL VARIABLES WHEN PAGE IS RELOADED
// sandiwch main menu code resets radio to n5
// ===================================================
function resetRadioDefaults() {

  const radios = document.querySelectorAll('input[name="jlpt"]');
  radios.forEach((radio) => {
    radio.checked = radio.value === DEFAULT_LEVEL;
  });
}

// helps reset the radio buttons
window.addEventListener("DOMContentLoaded", resetRadioDefaults);
window.addEventListener("pageshow", resetRadioDefaults);

function resetViewResults () {

}

// ----------------------------------------------------
for (const radio of radiosJlptSelection) {
  radio.addEventListener("change", () => {
    loadDailyWord(radio.value);
  });
}

// 4. Run it!
loadDailyWord("n5");

menuBtn.addEventListener("click", () => {
  menuModal.showModal();
});

feedbackBtn.addEventListener("click", () => {
  feedbackModal.showModal();
});

fbModalCloseBtn.addEventListener("click", () => {
  feedbackModal.close();
});

// added 2026/12/12
giveUpBtn.addEventListener("click", () => {
  responseInput.disabled = true;

  showResultModal("Word Skipped", counter);
});

// 5. Modal close listeners

closeMenuBtn.addEventListener("click", () => {
  menuModal.close();
});

closeModalBtn.addEventListener("click", () => {
  resultModal.close();
});

resultModal.addEventListener("click", (event) => {
  if (event.target === resultModal) {
    resultModal.close();
  }
});

// Helper function to open the modal for either win or loss
function showResultModal(titleText, attemptCount) {
  responseInput.blur();
  responseInput.disabled = true;

  modalTitle.textContent = titleText;
  document.getElementById("result-word").textContent = `${todaysWord.word}`;
  document.getElementById("result-reading").textContent = `${todaysWord.reading}`;
  document.getElementById("result-attempts").textContent = `${attemptCount}`;

  
  // for japanese and english translations -> result.modal
  const sentences = todaysWord.examples || [];
  const output = document.getElementById("result-translations"); 
  
  output.innerHTML = sentences
    .map(item => `${item.ja} \n ${item.en}`)
    .join("\n\n");

  viewResultsBtn.hidden = false;  
  resultModal.showModal();
}

viewResultsBtn.addEventListener("click", () => {
  resultModal.showModal();
});

// 6. Handle form submissions
form.addEventListener("submit", function (event) {
  event.preventDefault();

  if (!todaysWord) return;

  const cleaned = responseInput.value.trim();
  if (!cleaned) return;


  if (cleaned === todaysWord.word || cleaned === todaysWord.reading) {
    lines[counter].textContent = cleaned;
    lines[counter].style.backgroundColor = "#ADFFAD";
    showResultModal("Correct!", counter + 1);
  } else {

    if (lines[counter]) {
      lines[counter].textContent = cleaned;
      lines[counter].style.backgroundColor = "#FFC1AD";
    }

    counter++;
    responseInput.value = "";


    if (counter === 1){
      giveUpBtn.style.visibility = "visible";
    }

    if (counter === 4) {
      showResultModal("Out of Attempts!", counter);
    }
  }
});

formFeedback.addEventListener("submit", function (event) {
  console.log("feedback form working");
  // submitting data to supabase
  const cleaned = feedbackResponse.value.trim();
  console.log(cleaned);
  submitReport(cleaned);
});