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

//variables
let todaysWord = null; // holds today's word of the day based on time
let count = 0; // how many times the user got it wrong



// 1. A separate helper function just for the confusing Date math
function getDayOfYear() {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const msPerDay = 1000 * 60 * 60 * 24;
  
  // Using Math.floor instead of Math.ceil so Jan 1st starts at index 0
  return Math.floor((now - startOfYear) / msPerDay);
}

// 2. The main function to load the file and update the page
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
  const todaysWord = words[wordIndex];

  document.getElementById("change-text").textContent = todaysWord.meanings;

  // Return the object so other functions can use it
  return todaysWord; 
}


// 3. Run it!
loadDailyWord();

/*
Runs whenever the form is submitted, however it happens:
pressing Enter in the text box, or clicking the submit button.
(A button inside a form with no type attribute also defaults to submit.)
*/
form.addEventListener("submit", function (event) {
    //variables
    let counter = 0;

    // 1. stop the page from reloading
    event.preventDefault();
    // 2. log "submitted" to the console
    console.log("submitted");
    // 3. get the value from the page that is printed out todays
    //making a json file so it can be edited by app.js
    
    // 4. get user input
    const userGuess = responseInput.value;
    const cleaned = userGuess.trim();

    // 5. compare what is on the page with what is in user input

    if(cleaned === "今日"){
      console.log("correct");
    }
    else{
      console.log("incorrect");
    }

    // 6. if not correct then we tell them incorrect
    
        // 6.1 if they input the same answer then don't count it and tell them "already guessed" with shaking text
    
});

