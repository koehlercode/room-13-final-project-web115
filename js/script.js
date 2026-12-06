// Room 13 - WEB-115 Final Project
// Person 1: Story Engine and Game Logic

// Class 1: Story Scene
class StoryScene {
    constructor(title, paragraphs, choices) {
        this.title = title;
        this.paragraphs = paragraphs;
        this.choices = choices;
    }
}

// Class 2: Game State
class GameState {
    constructor() {
        this.currentScene = "arrival";
        this.inventory = [];
        this.fear = 0;
        this.history = [];
        this.puzzleSolved = false;
        this.timeRemaining = 60;
    }

    addItem(item) {
        if (!this.inventory.includes(item)) {
            this.inventory.push(item);
        }
    }
}

// Class 3: Inventory Item
class InventoryItem {
    constructor(name, description) {
        this.name = name;
        this.description = description;
    }
}

let game = new GameState();
let countdownInterval = null;


// Image and tooltip elements
const storyImage = document.getElementById("story-image");
const imageTooltip = document.getElementById("image-tooltip");

// Additional HTML element references
const inventoryList = document.getElementById("inventory-list");
const storyLog = document.getElementById("story-log");
const fearValue = document.getElementById("fear-value");
const fearMeter = document.getElementById("fear-meter");
const fearMeterFill = document.getElementById("fear-meter-fill");

// Play sound effects
function playSound(filename) {
    const sound = new Audio("sounds/" + filename);

    sound.play().catch(function (error) {
        console.log("Sound could not play:", error);
    });
}

// Update the visible inventory
function updateInventory() {

    inventoryList.innerHTML = "";

    for (let i = 0; i < game.inventory.length; i++) {

        const item = new InventoryItem(
            game.inventory[i],
            "An item discovered inside the hotel."
        );

        const listItem = document.createElement("li");

        listItem.textContent = item.name;
        listItem.title = item.description;

        inventoryList.appendChild(listItem);
    }
}

// Add entries to the story log
function addStoryLog(message) {

    const entry = document.createElement("p");

    entry.textContent = message;

    storyLog.appendChild(entry);
}

// Update the visible fear display
function updateFearDisplay() {

    fearValue.textContent = game.fear;

    fearMeterFill.style.width = game.fear + "%";

    fearMeter.setAttribute("aria-valuenow", game.fear);

    // Change meter color based on fear level
    if (game.fear < 30) {

        fearMeterFill.className = "fear-calm";

    } else if (game.fear < 60) {

        fearMeterFill.className = "fear-uneasy";

    } else if (game.fear < 85) {

        fearMeterFill.className = "fear-frightened";

    } else {

        fearMeterFill.className = "fear-terrified";

    }

}

// Cookie implementation
function setVisitCookie() {

    document.cookie =
        "room13Visited=true; max-age=2592000; path=/";

}

// Check whether the player has visited before
function checkVisitCookie() {

    return document.cookie.split("; ").some(
        cookie => cookie === "room13Visited=true"
    );

}

// Change the story image
function changeStoryImage(filename, hint) {

    if (!filename) {
        storyImage.hidden = true;
        imageTooltip.hidden = true;
        return;
    }

    storyImage.src = "images/" + filename;
    storyImage.hidden = false;
    storyImage.dataset.hint = hint;
}

// Show hint when mouse moves over the image
storyImage.addEventListener("mouseover", function () {

    imageTooltip.textContent = storyImage.dataset.hint;
    imageTooltip.hidden = false;

});

// Hide hint when mouse moves away
storyImage.addEventListener("mouseout", function () {

    imageTooltip.hidden = true;

});


// Story scene data
const scenes = {

    arrival: new StoryScene(
        "Hotel Arrival",
        [
            "You arrive at a mysterious hotel late at night.",
            "The entrance is open, but nobody is around.",
            "You decide to investigate."
        ],
        [
            { text: "Continue Inside", next: "explore" }
        ]
    ),

    explore: new StoryScene(
        "Choose Where to Explore",
        [
            "The hotel is unusually quiet.",
            "A dim light shines from the lobby.",
            "A dark hallway stretches ahead."
        ],
        [
            { text: "Explore the Lobby", next: "lobby" },
            { text: "Explore the Hallway", next: "hallway" }
        ]
    ),

    lobby: new StoryScene(
        "Hotel Lobby",
        [
            "You approach the reception desk.",
            "An old note contains the number 1313.",
            "You decide to keep the note."
        ],
        [
            { text: "Investigate Room 13", next: "room13" },
            { text: "Explore the Hallway", next: "hallway" }
        ]
    ),

    hallway: new StoryScene(
        "Dark Hallway",
        [
            "You walk through the dark hallway.",
            "A small hotel key lies on the floor.",
            "You pick it up and continue investigating."
        ],
        [
            { text: "Investigate Room 13", next: "room13" },
            { text: "Explore the Lobby", next: "lobby" }
        ]
    ),

    room13: new StoryScene(
        "Room 13",
        [
            "You finally reach Room 13.",
            "Strange noises come from behind the door.",
            "Something about this room feels wrong."
        ],
        [
            { text: "Inspect the Door", next: "door" }
        ]
    ),

    door: new StoryScene(
        "Inspect the Door",
        [
            "The door has a combination lock.",
            "A four-digit code is required.",
            "You must solve the puzzle to continue."
        ],
        [
            { text: "Attempt Puzzle", next: "puzzle" }
        ]
    ),

    puzzle: new StoryScene(
        "Solve the Puzzle",
        [
            "You have one opportunity to enter the code.",
            "Choose your answer carefully."
        ],
        []
    ),

    secret: new StoryScene(
        "Secret Room",
        [
            "The door unlocks successfully.",
            "Inside, you discover hidden hotel records.",
            "You realize the hotel is hiding a terrible secret."
        ],
        [
            { text: "Make Your Final Decision", next: "decision" }
        ]
    ),

    trap: new StoryScene(
        "Hotel Trap",
        [
            "The hotel suddenly goes dark.",
            "You failed to unlock the door, triggering a trap.",
            "You must decide what to do next."
        ],
        [
            { text: "Make Your Final Decision", next: "decision" }
        ]
    ),

    decision: new StoryScene(
        "Final Decision",
        [
            "The hotel begins shaking.",
            "You must decide whether to leave or investigate.",
            "Your next choice will determine your fate."
        ],
        [
            { text: "Escape the Hotel", next: "escape" },
            { text: "Remain Inside", next: "trapped" },
            { text: "Uncover the Truth", next: "truth" }
        ]
    ),

    escape: new StoryScene(
        "Ending 1: Escape",
        [
            "You run toward the hotel entrance.",
            "You escape before the doors close.",
            "You survived Room 13."
        ],
        []
    ),

    trapped: new StoryScene(
        "Ending 2: Trapped Forever",
        [
            "The hotel doors disappear.",
            "Every hallway leads back to Room 13.",
            "You are trapped forever."
        ],
        []
    ),

    truth: new StoryScene(
        "Ending 3: Discover the Truth",
        [
            "You uncover the hotel's hidden records.",
            "The mystery of Room 13 is finally revealed.",
            "You have discovered the truth."
        ],
        []
    )
};

// Display the current story scene
function displayScene(sceneName, restoring = false) {

    const scene = scenes[sceneName];

    if (!scene) {
        return;
    }

    // Prevent access to the truth ending
    // unless the puzzle was solved
    if (sceneName === "truth" && !game.puzzleSolved) {
        return;
    }

    game.currentScene = sceneName;


// Display the appropriate image for each scene
if (sceneName === "arrival") {

    // Temporary default image
    changeStoryImage(
        "Room13Key.png",
        "A mysterious hotel key."
    );

} else if (sceneName === "hallway") {

    changeStoryImage(
        "Room13Key.png",
        "A small hotel key left behind in the hallway."
    );

} else if (sceneName === "door" || sceneName === "puzzle") {

    changeStoryImage(
        "SecretDoorLock.png",
        "The secret door requires a four-digit combination."
    );

} else {

    changeStoryImage("", "");

}

    // Record story history
    if (!restoring) {

    // Increase fear when discovering important story moments
    // Only increase fear the first time a scene is visited
    if (!game.history.includes(scene.title)) {

        if (sceneName === "arrival") {
            game.fear = Math.min(100, game.fear + 15);
        }

        if (sceneName === "door") {
            game.fear = Math.min(100, game.fear + 15);
        }

    }

    game.history.push(scene.title);

    // Add scene to visible story log
    addStoryLog(scene.title);
}

    // Collect inventory items
    if (sceneName === "lobby") {
        game.addItem("Note: 1313");

        // Play hotel bell when entering lobby
        if (!restoring) {
            playSound("532751__iwanplays__hotel-bell.wav");
        }
    }

    if (sceneName === "hallway") {
        game.addItem("Hotel Key");
    }

    // Update visible inventory and fear
    updateInventory();
    updateFearDisplay();

    // Delayed story event
    if (sceneName === "arrival" && !restoring) {

        setTimeout(function () {

            if (game.currentScene === "arrival") {

                document.getElementById("game-message")
                    .textContent =
                    "A distant bell echoes from inside the hotel.";

            }

        }, 6000);

    }

    // Update scene title
    document.getElementById("scene-title")
        .textContent = scene.title;

    // Update story paragraphs
    for (let i = 0; i < 3; i++) {

        document.getElementById(
            "story-text-" + (i + 1)
        ).textContent = scene.paragraphs[i] || "";

    }

    // Determine which choices are available
    const availableChoices = scene.choices.filter(choice => {

        if (choice.next === "truth") {
            return game.puzzleSolved;
        }

        return true;

    });

    // Update navigation buttons
    for (let i = 0; i < 3; i++) {

        const button = document.getElementById(
            "choice" + (i + 1)
        );

        const choice = availableChoices[i];

        if (choice) {

            button.textContent = choice.text;
            button.hidden = false;
            button.dataset.next = choice.next;

        } else {

            button.hidden = true;
            delete button.dataset.next;

        }
    }

    // Show puzzle only during the puzzle scene
    document.getElementById("puzzle-container").hidden =
        sceneName !== "puzzle";

    // Control the countdown timer
    if (sceneName === "puzzle") {

        startCountdown(
            restoring ? game.timeRemaining : 60
        );

    } else {

        stopCountdown();

    }
}

// Navigation button event listeners
for (let i = 1; i <= 3; i++) {

    document.getElementById("choice" + i)
        .addEventListener("click", function () {

            const nextScene = this.dataset.next;

            if (nextScene) {
                displayScene(nextScene);
            }

        });
}

// Puzzle validation
document.getElementById("puzzle-submit")
    .addEventListener("click", function () {

        // Only accept answers during the puzzle
        if (game.currentScene !== "puzzle") {
            return;
        }

        const answer = document
            .getElementById("puzzle-input")
            .value.trim();

        // Regular expression: exactly four digits
        const codePattern = /^\d{4}$/;

        if (!codePattern.test(answer)) {

            document.getElementById("puzzle-feedback")
                .textContent =
                "Please enter exactly four digits.";

            return;
        }

        // Clear puzzle input and feedback
        document.getElementById("puzzle-input").value = "";

        document.getElementById("puzzle-feedback")
            .textContent = "";

        // Correct and incorrect answer conditions
        if (answer === "1313") {

            game.puzzleSolved = true;

            // Play open door sound
            playSound("321086__benjaminnelan__open-door-1.wav");

            displayScene("secret");

        } else {

            game.puzzleSolved = false;

            // Increase fear after incorrect answer
            game.fear = Math.min(100, game.fear + 25);

            updateFearDisplay();

            displayScene("trap");

        }
    });

// Restart game
document.getElementById("restart-button")
    .addEventListener("click", function () {

        stopCountdown();

        game = new GameState();

        document.getElementById("puzzle-input")
            .value = "";

        document.getElementById("puzzle-feedback")
            .textContent = "";

        document.getElementById("game-message")
            .textContent = "";

        // Clear inventory and story log
        inventoryList.innerHTML = "";
        storyLog.innerHTML = "";

        // Reset fear display
        updateFearDisplay();

        displayScene("arrival");

    });

// Save game using JSON.stringify()
document.getElementById("save-button")
    .addEventListener("click", function () {

        try {

            const savedGame = JSON.stringify(game);

            localStorage.setItem(
                "room13Save",
                savedGame
            );

            document.getElementById("game-message")
                .textContent = "Game saved successfully!";

        } catch (error) {

            document.getElementById("game-message")
                .textContent = "Unable to save game.";

            console.error(error);

        }
    });

// Load game using JSON.parse()
document.getElementById("load-button")
    .addEventListener("click", function () {

        try {

            const savedGame =
                localStorage.getItem("room13Save");

            if (!savedGame) {

                document.getElementById("game-message")
                    .textContent = "No saved game found.";

                return;

            }

            const savedData = JSON.parse(savedGame);

            // Validate saved scene
            if (
                !savedData ||
                !Object.hasOwn(scenes, savedData.currentScene)
            ) {

                throw new Error("Invalid saved scene.");

            }

            // Validate saved ending
            if (
                savedData.currentScene === "truth" &&
                savedData.puzzleSolved !== true
            ) {

                throw new Error("Invalid ending state.");

            }

            // Validate saved inventory and history
            if (
                !Array.isArray(savedData.inventory) ||
                !Array.isArray(savedData.history)
            ) {

                throw new Error("Invalid saved game data.");

            }

            stopCountdown();

            // Restore game state and class methods
            game = Object.assign(
                new GameState(),
                savedData
            );

            document.getElementById("puzzle-input")
                .value = "";

            document.getElementById("puzzle-feedback")
                .textContent = "";

            // Restore visible inventory and story log
            updateInventory();

            storyLog.innerHTML = "";

            for (let i = 0; i < game.history.length; i++) {
                addStoryLog(game.history[i]);
            }

            updateFearDisplay();

            displayScene(game.currentScene, true);

            document.getElementById("game-message")
                .textContent = "Game loaded successfully!";

        } catch (error) {

            document.getElementById("game-message")
                .textContent = "Unable to load game.";

            console.error(error);

        }
    });

// Update visible timer
function updateTimerDisplay() {

    document.getElementById("timer-display")
        .textContent =
        "Time: " + game.timeRemaining + " seconds";

}

// Stop countdown
function stopCountdown() {

    clearInterval(countdownInterval);

    countdownInterval = null;

    document.getElementById("timer-display")
        .textContent = "Time: --";

}

// Start countdown using setInterval()
function startCountdown(seconds = 60) {

    stopCountdown();

    game.timeRemaining =
        Number.isInteger(seconds) &&
        seconds > 0 &&
        seconds <= 60 ? seconds : 60;

    updateTimerDisplay();

    countdownInterval = setInterval(function () {

        game.timeRemaining--;

        updateTimerDisplay();

        // Handle countdown expiration
        if (game.timeRemaining <= 0) {

            stopCountdown();

            game.puzzleSolved = false;

            // Increase fear when time runs out
            game.fear = Math.min(100, game.fear + 20);

            updateFearDisplay();

            displayScene("trap");

            document.getElementById("game-message")
                .textContent = "Time expired!";

        }

    }, 1000);

}

// Keyboard event handling
document.addEventListener("keydown", function (event) {

    // Press Enter to submit the puzzle
    if (
        event.key === "Enter" &&
        game.currentScene === "puzzle"
    ) {

        document.getElementById("puzzle-submit").click();

    }

    // Press Escape to hide the image hint
    if (event.key === "Escape") {

        imageTooltip.hidden = true;

    }

});

// Document click event listener
document.addEventListener("click", function (event) {

    // Show image hint when the image is clicked
    if (event.target === storyImage && !storyImage.hidden) {

        imageTooltip.textContent = storyImage.dataset.hint;

        imageTooltip.hidden = false;

    }

});

// Initialize game

// Check and set visitor cookie
const returningVisitor = checkVisitCookie();

setVisitCookie();

displayScene("arrival");

// Welcome returning visitors
if (returningVisitor) {

    document.getElementById("game-message")
        .textContent = "Welcome back to Room 13.";

}
