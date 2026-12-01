//functions:
// form.addEventListener();
// TODO
// design the game
// randmize output based on date
//
"use strict"; // "modern way" of javascript


// Where we get the answers from
const form = document.querySelector("#guess-form"); // form contains the submit
const responseInput = document.querySelector("#response");

// Store the daily word and guess counter at the top level so the form can access them
let todaysWord = null;
let counter = 0;

// 1. Load the daily word and update the page
async function loadDailyWord() {
  const res = await fetch("/jlpt_daily/data/json/words/n5.json");
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const words = await res.json();

  const startDate = new Date(2026, 0, 1); 
  const today = new Date();
  startDate.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);

  const msPerDay = 1000 * 60 * 60 * 24;
  const daysElapsed = Math.round((today - startDate) / msPerDay);

  const wordIndex = daysElapsed % words.length;
  todaysWord = words[wordIndex]; // Save to the outer variable

  document.getElementById("change-text").textContent = todaysWord.meanings;
}

// 2. Run it!
loadDailyWord();

// 3. Handle form submissions
form.addEventListener("submit", function (event) {
  event.preventDefault();

  // Guard clause: stop if the JSON hasn't finished loading yet
  if (!todaysWord) return;

  const cleaned = responseInput.value.trim();

  // Compare against the actual loaded word (adjust property name if your JSON uses .kanji or .expression)
  if (cleaned === todaysWord.word || cleaned === todaysWord.reading) {
    console.log("correct");
  } else {
    counter++;
    console.log("incorrect, attempts:", counter);
  }
});

const winModal = document.getElementById("win-modal");
const closeModalBtn = document.getElementById("close-modal-btn");

// Close popup when clicking the Close button
closeModalBtn.addEventListener("click", () => {
  winModal.close();
});

// Close popup if user taps outside the box on the dark backdrop
winModal.addEventListener("click", (event) => {
  if (event.target === winModal) {
    winModal.close();
  }
});

// --- Inside your existing form submit listener ---
if (cleaned === todaysWord.word || cleaned === todaysWord.reading) {
  // 1. Hide the mobile keyboard so it doesn't block the popup
  responseInput.blur();

  // 2. Fill in the popup details
  document.getElementById("win-word").textContent = `Word: ${todaysWord.word}`;
  document.getElementById("win-reading").textContent = `Reading: ${todaysWord.reading}`;
  document.getElementById("win-attempts").textContent = `Attempts: ${counter + 1}`;

  // 3. Disable input so they can't keep submitting after winning
  responseInput.disabled = true;

  // 4. Open the popup
  winModal.showModal();
}

