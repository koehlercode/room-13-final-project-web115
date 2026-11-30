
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
        this.health = 100;
        this.history = [];
        this.puzzleSolved = false;
    }

    addItem(item) {
        if (!this.inventory.includes(item)) {
            this.inventory.push(item);
        }
    }
}

let game = new GameState();

// Story scene data
// Placeholder narrative for team review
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
            "The door has an electronic keypad.",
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
            "The keypad lights up.",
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
            "The incorrect code has triggered a trap.",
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
function displayScene(sceneName) {

    const scene = scenes[sceneName];

    if (!scene) {
        return;
    }

    game.currentScene = sceneName;
    game.history.push(scene.title);

    // Collect items
    if (sceneName === "lobby") {
        game.addItem("Note: 1313");
    }

    if (sceneName === "hallway") {
        game.addItem("Hotel Key");
    }

    // Update story text
    document.getElementById("scene-title").textContent =
        scene.title;

    for (let i = 0; i < 3; i++) {
        document.getElementById(
            "story-text-" + (i + 1)
        ).textContent = scene.paragraphs[i] || "";
    }

    // Update navigation buttons
    for (let i = 0; i < 3; i++) {

        const button = document.getElementById(
            "choice" + (i + 1)
        );

        const choice = scene.choices[i];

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
        // Control the puzzle countdown
if (sceneName === "puzzle") {
    startCountdown();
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

        const answer = document
            .getElementById("puzzle-input")
            .value.trim();

        const codePattern = /^\d{4}$/;

        if (!codePattern.test(answer)) {

            document.getElementById(
                "puzzle-feedback"
            ).textContent =
                "Please enter exactly four digits.";

            return;
        }

        if (answer === "1313") {
            game.puzzleSolved = true;
            displayScene("secret");
        } else {
            game.puzzleSolved = false;
            displayScene("trap");
        }

        document.getElementById("puzzle-input").value = "";
        document.getElementById("puzzle-feedback").textContent = "";
    });

// Restart game
document.getElementById("restart-button")
    .addEventListener("click", function () {

        game = new GameState();

        document.getElementById("puzzle-input").value = "";
        document.getElementById("puzzle-feedback").textContent = "";

        displayScene("arrival");
    });
// Save game using JSON.stringify()
document.getElementById("save-button")
    .addEventListener("click", function () {

        try {
            const savedGame = JSON.stringify(game);

            localStorage.setItem("room13Save", savedGame);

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

            if (!Object.hasOwn(scenes, savedData.currentScene)) {
                throw new Error("Invalid saved scene.");
            }

            game = Object.assign(
                new GameState(),
                savedData
            );

            displayScene(game.currentScene);

            // Prevent duplicate history entry when loading
            game.history.pop();

            document.getElementById("game-message")
                .textContent = "Game loaded successfully!";

        } catch (error) {

            document.getElementById("game-message")
                .textContent = "Unable to load game.";

            console.error(error);
        }
    });// Countdown timer
let countdownInterval = null;
let timeRemaining = 60;

// Update the visible timer
function updateTimerDisplay() {
    document.getElementById("timer-display")
        .textContent = "Time: " + timeRemaining + " seconds";
}

// Stop the countdown
function stopCountdown() {
    clearInterval(countdownInterval);
    countdownInterval = null;

    document.getElementById("timer-display")
        .textContent = "Time: --";
}

// Start the countdown
function startCountdown() {
    stopCountdown();

    timeRemaining = 60;

    updateTimerDisplay();

    countdownInterval = setInterval(function () {

        timeRemaining--;

        updateTimerDisplay();

        if (timeRemaining <= 0) {

            stopCountdown();

            game.puzzleSolved = false;

            displayScene("trap");

            document.getElementById("game-message")
                .textContent = "Time expired!";
        }

    }, 1000);
}
// Initialize game
displayScene("arrival");
