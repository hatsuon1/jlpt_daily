"use strict";

// 1. Grab DOM elements
const form = document.querySelector("#guess-form");
const responseInput = document.querySelector("#response");
const winModal = document.getElementById("win-modal");
const closeModalBtn = document.getElementById("close-modal-btn");

// 2. Store the daily word and guess counter at the top level
let todaysWord = null;
let counter = 0;

// 3. Load the daily word and update the page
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
  todaysWord = words[wordIndex];

  document.getElementById("change-text").textContent = todaysWord.meanings;
}

// 4. Run it!
loadDailyWord();

// 5. Modal close listeners
closeModalBtn.addEventListener("click", () => {
  winModal.close();
});

winModal.addEventListener("click", (event) => {
  if (event.target === winModal) {
    winModal.close();
  }
});

// 6. Handle form submissions
form.addEventListener("submit", function (event) {
  event.preventDefault();

  // Guard clause: stop if the JSON hasn't finished loading yet
  if (!todaysWord) return;

  const cleaned = responseInput.value.trim();
  if (!cleaned) return; // Ignore empty submissions which seems similar to python

  // Check if the guess matches the word or reading
  if (cleaned === todaysWord.word || cleaned === todaysWord.reading) {
    console.log("correct"); //hiragana or kanji gives tells us correct

    // Hide the mobile keyboard so it doesn't block the popup
    responseInput.blur();

    // Fill in the popup details
    document.getElementById("win-word").textContent = `Word: ${todaysWord.word}`;
    document.getElementById("win-reading").textContent = `Reading: ${todaysWord.reading}`;
    document.getElementById("win-attempts").textContent = `Attempts: ${counter + 1}`;

    // Disable input and submit button so they can't keep submitting after winning
    responseInput.disabled = true;

    // Open the popup
    winModal.showModal();
  } else {
    counter++;
    console.log("incorrect, attempts:", counter);

    if(counter == 4) {
      //then display you lost box
      console.log(`Player lost answer: ${todaysWord.word} : ${todaysWord.reading}`);
    }
    responseInput.value = ""; // Optional: clear input for the next guess
  }
});
