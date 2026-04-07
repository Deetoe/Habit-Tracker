// ============================================================
// script.js — Controls how the app behaves (the logic).
// JavaScript can read/change the page, respond to user actions,
// and store data. This file does all three.
// ============================================================


// ============================================================
// SECTION 1: LOAD SAVED HABITS
// ============================================================

// "let" creates a variable — a named box that stores a value.
// We use "let" (not "const") because this list will change over time.
let habits = JSON.parse(localStorage.getItem("habits")) || [];

// Breaking that line down piece by piece:
//
// localStorage
//   → The browser's built-in storage system. Like a small notepad
//     the browser keeps for your website. Survives page refresh and
//     closing/reopening the tab.
//
// localStorage.getItem("habits")
//   → Reads whatever was saved under the label "habits".
//   → Returns null if nothing has been saved yet.
//
// JSON.parse(...)
//   → localStorage can only store plain text (strings).
//     Our habits are objects ({ name: "Exercise", done: false }).
//     JSON.parse converts the saved text BACK into real JavaScript data.
//     Think of it as "unzipping" the data.
//
// || []
//   → The || means "or". If getItem returned null (nothing saved),
//     we use an empty array [] instead so the app doesn't crash.
//
// End result: habits is either the previously saved list, or a fresh empty list.


// ============================================================
// SECTION 2: SAVE HABITS
// ============================================================

// A "function" is a reusable block of instructions.
// It only runs when something calls it by name: saveHabits()
function saveHabits() {

  localStorage.setItem("habits", JSON.stringify(habits));
  // localStorage.setItem("label", value)
  //   → Writes data to browser storage under the given label.
  //
  // JSON.stringify(habits)
  //   → Converts our habits array into plain text so localStorage can store it.
  //     The opposite of JSON.parse. Think of it as "zipping" the data.
  //     Example output: '[{"name":"Exercise","done":false}]'
}


// ============================================================
// SECTION 3: RENDER HABITS (draw the list on screen)
// ============================================================

// This function is the "painter". It looks at the habits array
// and builds the visible HTML list from scratch every time it runs.
function renderHabits() {

  const list = document.getElementById("habit-list");
  // "document" represents the entire HTML page.
  // .getElementById("habit-list") finds the <ul id="habit-list"> element.
  // "const" means this variable won't be reassigned — it always points to the same element.

  list.innerHTML = "";
  // Wipes the entire list clean before redrawing it.
  // This prevents habits from appearing twice if we render again after a change.

  habits.forEach(function (habit, index) {
    // .forEach() loops through every item in the habits array, one by one.
    // For each item it runs the function we pass in.
    //
    // "habit" = the current item, e.g. { name: "Exercise", done: false }
    // "index" = the position number of this item (0, 1, 2, 3...)
    //   Arrays start at 0, so the first habit is habits[0].
    //   We need index to know WHICH habit to toggle or delete later.

    const li = document.createElement("li");
    // Creates a brand new <li> element in memory (not on screen yet).
    // We'll build it up and then attach it to the page.

    li.className = "habit-item" + (habit.done ? " done" : "");
    // Sets the CSS class(es) on this <li>.
    //
    // (habit.done ? " done" : "") is a TERNARY OPERATOR — a compact if/else:
    //   habit.done is either true or false.
    //   If true  → result is " done"  → li gets class "habit-item done"
    //   If false → result is ""       → li gets class "habit-item"
    //
    // The "done" class triggers the strikethrough style in CSS.

    li.innerHTML = `
      <div class="habit-left">
        <input type="checkbox" ${habit.done ? "checked" : ""} onchange="toggleHabit(${index})" />
        <span class="habit-name">${habit.name}</span>
      </div>
      <button class="delete-btn" onclick="deleteHabit(${index})">✕</button>
    `;
    // .innerHTML lets us write HTML directly as a string to fill the element.
    //
    // Backticks ` ` are a "template literal" — they allow multi-line strings
    // and let us embed JavaScript values using ${ }.
    //
    // ${habit.done ? "checked" : ""}
    //   → If the habit is done, adds the word "checked" to the checkbox HTML,
    //     which makes the checkbox appear ticked. Otherwise adds nothing.
    //
    // onchange="toggleHabit(${index})"
    //   → When the checkbox is ticked/unticked, call toggleHabit() with this habit's index.
    //   → ${index} gets replaced with the actual number, e.g. toggleHabit(0)
    //
    // ${habit.name}
    //   → Gets replaced with the actual habit name, e.g. "Exercise"
    //
    // onclick="deleteHabit(${index})"
    //   → When the ✕ button is clicked, call deleteHabit() with this habit's index.

    list.appendChild(li);
    // Takes the <li> we built in memory and attaches it to the <ul> on the page.
    // "append" = add to the end. "Child" = nested inside the parent element.
  });
}


// ============================================================
// SECTION 4: ADD A HABIT
// ============================================================

function addHabit() {

  const input = document.getElementById("habit-input");
  // Finds the <input id="habit-input"> text box in the HTML.

  const name = input.value.trim();
  // input.value  → The text currently typed in the input box.
  // .trim()      → Removes any accidental spaces at the start or end.
  //                e.g. "  Exercise  " becomes "Exercise".

  if (name === "") return;
  // "===" checks if two values are exactly equal (value AND type).
  // If the name is an empty string (user typed nothing), we exit the function
  // immediately using "return" — so no blank habit gets added.

  habits.push({ name: name, done: false });
  // .push() adds a new item to the END of an array.
  //
  // { name: name, done: false } is a JavaScript OBJECT.
  // Objects store related data together as key: value pairs.
  // Every habit has two pieces of data:
  //   name: the text the user typed (e.g. "Exercise")
  //   done: whether it's been completed (always starts as false)

  input.value = "";
  // Clears the text box after adding, so the user can type the next habit.

  saveHabits();
  // Saves the updated habits array to localStorage.

  renderHabits();
  // Redraws the list on screen so the new habit appears immediately.
}


// ============================================================
// SECTION 5: TOGGLE A HABIT (check / uncheck)
// ============================================================

function toggleHabit(index) {
  // "index" is passed in when called — it tells us WHICH habit was ticked.
  // e.g. toggleHabit(2) means the 3rd habit (index 2).

  habits[index].done = !habits[index].done;
  // habits[index]       → Gets the habit object at position "index".
  // .done               → Accesses the "done" property of that object.
  // !habits[index].done → The "!" is the NOT operator. It flips a boolean:
  //                        !true  = false
  //                        !false = true
  // So this line reads: "set done to the opposite of what it currently is."

  saveHabits();
  // Save the change.

  renderHabits();
  // Redraw the list so the strikethrough appears/disappears.
}


// ============================================================
// SECTION 6: DELETE A HABIT
// ============================================================

function deleteHabit(index) {
  // "index" tells us which habit to remove.

  habits.splice(index, 1);
  // .splice() removes items from an array.
  // First argument  (index) → where to start removing.
  // Second argument (1)     → how many items to remove.
  // So this removes exactly 1 habit at the given position.

  saveHabits();
  // Save the updated list.

  renderHabits();
  // Redraw the list without the deleted habit.
}


// ============================================================
// SECTION 7: EVENT LISTENERS
// ============================================================
// Event listeners "watch" an element and wait for something to happen.
// When it does, they call a function.

document.getElementById("add-btn").addEventListener("click", addHabit);
// Finds the Add Habit button and listens for a "click" event.
// When clicked → calls addHabit().
// Note: we write addHabit WITHOUT () here.
//   addHabit   → passes the function itself (to be called later when clicked)
//   addHabit() → would call it immediately right now (not what we want)

document.getElementById("habit-input").addEventListener("keydown", function (event) {
  // Finds the text input and listens for a "keydown" event.
  // "keydown" fires every time the user presses any key while the input is focused.
  //
  // The browser automatically passes an "event" object into this function.
  // It contains information about what just happened — including which key was pressed.

  if (event.key === "Enter") {
    // event.key → the name of the key that was pressed, e.g. "a", "Shift", "Enter".
    // If the user pressed Enter, add the habit.

    addHabit();
    // Call addHabit — same as clicking the button, but triggered by the keyboard.
  }
});


// ============================================================
// SECTION 8: INITIAL RENDER
// ============================================================

renderHabits();
// This runs once, immediately when the page loads.
// It draws any habits that were already saved in localStorage,
// so the user sees their list right away without having to do anything.
