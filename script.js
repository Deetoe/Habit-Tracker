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

// MIGRATION: Give any habit loaded from storage a "General" category
// if it was saved before categories were added to the app.
// .map() loops through an array and returns a new version of each item.
habits = habits.map(function (habit) {
  if (!habit.category) {
    // If "category" is missing or undefined, fill it in with "General".
    // If it already exists, the if-block is skipped and the habit is untouched.
    habit.category = "General";
  }
  return habit;
  // "return habit" gives back the (possibly updated) habit so .map() can collect it.
});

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

  // --- PASS 1: Collect unique category names in the order they appear ---

  const categories = [];
  // Start with an empty array to hold category names we discover.

  habits.forEach(function (habit) {
    if (!categories.includes(habit.category)) {
      // .includes() checks if the value is already in the array (returns true/false).
      // If we haven't seen this category yet, add it.
      categories.push(habit.category);
    }
  });

  // --- PASS 2: For each category, render a heading then its habits ---

  categories.forEach(function (category) {
    // Loop through the category names we just collected.

    // -- Render the category heading --
    const heading = document.createElement("li");
    heading.className = "category-heading";
    // A new CSS class we'll style in the next step.

    heading.textContent = category;
    // .textContent sets the visible text of the element.
    // e.g. if category is "Health", the heading shows "Health".

    list.appendChild(heading);

    // -- Render each habit that belongs to this category --
    habits.forEach(function (habit, index) {
      // Loop through ALL habits, but skip ones that don't belong here.

      if (habit.category !== category) return;
      // "return" inside a forEach skips to the next iteration (like "continue" in other languages).
      // "!==" means "not exactly equal" — so we skip habits from other categories.

      const li = document.createElement("li");
      // Creates a brand new <li> element in memory (not on screen yet).

      li.className = "habit-item" + (habit.done ? " done" : "");
      // Same as before — adds the "done" class if the habit is completed.

      li.innerHTML = `
        <div class="habit-left">
          <input type="checkbox" ${habit.done ? "checked" : ""} onchange="toggleHabit(${index})" />
          <span class="habit-name">${habit.name}</span>
        </div>
        <button class="delete-btn" onclick="deleteHabit(${index})">✕</button>
      `;
      // Identical to the original — the index still refers to the habit's position
      // in the global habits array, so toggleHabit() and deleteHabit() work unchanged.

      list.appendChild(li);
    });
  });
}


// ============================================================
// SECTION 4: ADD A HABIT
// ============================================================

function addHabit() {

  const input = document.getElementById("habit-input");
  // Finds the <input id="habit-input"> text box in the HTML.

  const categoryInput = document.getElementById("category-input");
  // Finds the <select id="category-input"> dropdown in the HTML.

  const category = categoryInput.value;
  // .value on a <select> gives us the "value" attribute of whichever <option> is selected.
  // e.g. if "Health" is chosen, category will be the string "Health".

  const name = input.value.trim();
  // input.value  → The text currently typed in the input box.
  // .trim()      → Removes any accidental spaces at the start or end.
  //                e.g. "  Exercise  " becomes "Exercise".

  if (name === "") return;
  // "===" checks if two values are exactly equal (value AND type).
  // If the name is an empty string (user typed nothing), we exit the function
  // immediately using "return" — so no blank habit gets added.

  habits.push({ name: name, done: false, category: category });
  // Added "category: category" — the habit object now stores which category was selected.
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

  closeModal();
  // Closes the modal after successfully adding the habit.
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
// SECTION 7a: MODAL OPEN / CLOSE
// ============================================================

function openModal() {
  const overlay = document.getElementById("modal-overlay");

  overlay.classList.remove("hidden");
  // "classList" is the list of CSS classes on an element.
  // .remove("hidden") takes "hidden" off the list, making the overlay visible.

  document.getElementById("habit-input").focus();
  // Moves the keyboard cursor into the text field automatically,
  // so the user can start typing immediately without clicking.
}

function closeModal() {
  const overlay = document.getElementById("modal-overlay");

  overlay.classList.add("hidden");
  // Puts "hidden" back on the overlay, triggering display:none in CSS.

  // Clear the fields so the modal starts blank next time it opens.
  document.getElementById("habit-input").value = "";
  document.getElementById("category-input").selectedIndex = 0;
  // selectedIndex = 0 resets the dropdown back to its first option ("General").
}


// ============================================================
// SECTION 7: EVENT LISTENERS
// ============================================================
// Event listeners "watch" an element and wait for something to happen.
// When it does, they call a function.

// --- Open the modal when the "+ Add Habit" button is clicked ---
document.getElementById("open-modal-btn").addEventListener("click", openModal);


// --- Close the modal via the × button ---
document.getElementById("modal-close-btn").addEventListener("click", closeModal);


// --- Close the modal by clicking the dimmed overlay background ---
document.getElementById("modal-overlay").addEventListener("click", function (event) {
  // This listener fires when ANYTHING inside the overlay is clicked,
  // including the modal box. We only want to close when the DIM AREA is clicked.
  //
  // event.target     → the element the user actually clicked on.
  // event.currentTarget → the element this listener is attached to (the overlay).
  // If they are the same, the user clicked the dim area — not inside the modal box.

  if (event.target === event.currentTarget) {
    closeModal();
  }
});


// --- Save via the Save Habit button inside the modal ---
document.getElementById("save-habit-btn").addEventListener("click", addHabit);
// addHabit() already calls closeModal() at the end, so no extra work needed here.


// --- Keyboard shortcuts: Enter to save, Escape to close ---
document.addEventListener("keydown", function (event) {
  // Listen on the whole document so Escape works no matter which
  // element is focused inside the modal.

  const overlay = document.getElementById("modal-overlay");
  const modalIsOpen = !overlay.classList.contains("hidden");
  // .contains("hidden") returns true if "hidden" is in the class list.
  // We flip it with ! so modalIsOpen is true when the modal is visible.

  if (!modalIsOpen) return;
  // If the modal is closed, ignore all keystrokes — don't interfere
  // with any other keyboard behaviour on the page.

  if (event.key === "Escape") {
    closeModal();
  }

  if (event.key === "Enter") {
    addHabit();
    // addHabit() validates input, saves, and calls closeModal() if valid.
  }
});


// ============================================================
// SECTION 8: INITIAL RENDER
// ============================================================

renderHabits();
// This runs once, immediately when the page loads.
// It draws any habits that were already saved in localStorage,
// so the user sees their list right away without having to do anything.
