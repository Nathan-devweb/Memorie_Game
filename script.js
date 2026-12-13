const images = [
    "img/img (1).jpg",
    "img/img (2).jpg",
    "img/img (3).jpg",
    "img/img (4).jpg",
    "img/img (5).jpg",
    "img/img (6).jpg",
    "img/img (7).jpg",
    "img/img (8).jpg"
]

const board = document.querySelector(".cards-container")
const timerDisplay = document.querySelector("#current-time")
const lastDisplay = document.querySelector("#last-time")
const bestDisplay = document.querySelector("#best-time")
const statusDisplay = document.querySelector("#game-status")
const movesDisplay = document.querySelector("#moves")
const restartButton = document.querySelector("#restart")
const formatter = new Intl.NumberFormat("fr-FR", {
    minimumIntegerDigits: 2,
    useGrouping: false
})

let firstCard = null
let lockBoard = false
let matchedPairs = 0
let moves = 0
let elapsedSeconds = 0
let timerId = null
let mismatchTimeoutId = null
let bestSeconds = null
let lastSeconds = null

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${formatter.format(minutes)}:${formatter.format(remainingSeconds)}`
}

function shuffle(items) {
    const shuffled = [...items]

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }

    return shuffled
}

function createCard(image, index) {
    const card = document.createElement("button")
    const picture = document.createElement("img")

    card.className = "card"
    card.type = "button"
    card.dataset.image = image
    card.dataset.index = String(index)
    card.setAttribute("aria-label", `Carte ${index + 1}, cachée`)
    picture.src = image
    picture.alt = ""
    picture.draggable = false
    card.append(picture)

    return card
}

function renderBoard() {
    const deck = shuffle([...images, ...images])
    const fragment = document.createDocumentFragment()

    deck.forEach((image, index) => fragment.append(createCard(image, index)))
    board.replaceChildren(fragment)
}

function startTimer() {
    if (timerId !== null) return

    timerId = window.setInterval(() => {
        elapsedSeconds += 1
        timerDisplay.textContent = formatTime(elapsedSeconds)
    }, 1000)
}

function stopTimer() {
    if (timerId === null) return

    window.clearInterval(timerId)
    timerId = null
}

function updateBestTime() {
    if (bestSeconds === null || elapsedSeconds < bestSeconds) {
        bestSeconds = elapsedSeconds
        bestDisplay.textContent = formatTime(bestSeconds)
    }
}

function finishGame(assisted = false) {
    stopTimer()
    lastSeconds = elapsedSeconds
    lastDisplay.textContent = formatTime(lastSeconds)
    if (assisted) {
        statusDisplay.textContent = "Partie résolue automatiquement."
    } else {
        updateBestTime()
        statusDisplay.textContent = `Bravo ! Partie terminée en ${formatTime(elapsedSeconds)}.`
    }
    restartButton.focus()
}

function clearMismatchTimeout() {
    if (mismatchTimeoutId === null) return

    window.clearTimeout(mismatchTimeoutId)
    mismatchTimeoutId = null
}

function revealCard(card) {
    card.classList.add("is-revealed")
    card.setAttribute("aria-label", `Carte ${Number(card.dataset.index) + 1}, révélée`)
}

function hideCard(card) {
    card.classList.remove("is-revealed")
    card.setAttribute("aria-label", `Carte ${Number(card.dataset.index) + 1}, cachée`)
}

function handleCardClick(event) {
    const card = event.target.closest(".card")
    if (!card || lockBoard || card.classList.contains("is-revealed") ||
        card.classList.contains("is-matched")) return

    startTimer()
    revealCard(card)

    if (firstCard === null) {
        firstCard = card
        return
    }

    moves += 1
    movesDisplay.textContent = String(moves)

    if (firstCard.dataset.image === card.dataset.image) {
        firstCard.classList.add("is-matched")
        card.classList.add("is-matched")
        firstCard.setAttribute("aria-label", "Paire trouvée")
        card.setAttribute("aria-label", "Paire trouvée")
        firstCard = null
        matchedPairs += 1

        if (matchedPairs === images.length) finishGame()
        else statusDisplay.textContent = "Paire trouvée. Continuez !"
        return
    }

    lockBoard = true
    statusDisplay.textContent = "Pas de paire. Retenez leur position !"
    const previousCard = firstCard
    firstCard = null

    mismatchTimeoutId = window.setTimeout(() => {
        hideCard(previousCard)
        hideCard(card)
        lockBoard = false
        mismatchTimeoutId = null
        statusDisplay.textContent = "À vous de jouer."
    }, 800)
}

function solveGame() {
    if (matchedPairs === images.length) return

    clearMismatchTimeout()
    firstCard = null
    lockBoard = false

    const remainingPairs = images.length - matchedPairs
    const unmatchedCards = [...board.querySelectorAll(".card:not(.is-matched)")]

    unmatchedCards.forEach(card => {
        card.classList.remove("is-revealed")
        card.classList.add("is-matched")
        card.setAttribute("aria-label", "Paire trouvée")
    })

    matchedPairs = images.length
    moves += remainingPairs
    movesDisplay.textContent = String(moves)
    finishGame(true)
}

function startNewGame() {
    stopTimer()
    clearMismatchTimeout()
    firstCard = null
    lockBoard = false
    matchedPairs = 0
    moves = 0
    elapsedSeconds = 0
    timerDisplay.textContent = formatTime(elapsedSeconds)
    movesDisplay.textContent = "0"
    statusDisplay.textContent = "Retournez deux cartes pour trouver une paire."
    renderBoard()
}

board.addEventListener("click", handleCardClick)
restartButton.addEventListener("click", startNewGame)
renderBoard()
