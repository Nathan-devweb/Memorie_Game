const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const { JSDOM } = require("jsdom")

const rootDir = path.join(__dirname, "..")
const html = fs.readFileSync(path.join(rootDir, "index.html"), "utf8")
const script = fs.readFileSync(path.join(rootDir, "script.js"), "utf8")

function createGame() {
    const source = html.replace(
        '<script src="script.js" defer></script>',
        `<script>${script}</script>`
    )
    return new JSDOM(source, { runScripts: "dangerously", pretendToBeVisual: true })
}

function getGroups(cards) {
    const groups = new Map()
    cards.forEach(card => {
        const group = groups.get(card.dataset.image) || []
        group.push(card)
        groups.set(card.dataset.image, group)
    })
    return [...groups.values()]
}

test("creates 16 accessible cards containing two of each image", () => {
    const dom = createGame()
    const cards = [...dom.window.document.querySelectorAll(".card")]
    const groups = getGroups(cards)

    assert.equal(cards.length, 16)
    assert.equal(groups.length, 8)
    assert.ok(groups.every(group => group.length === 2))
    assert.ok(cards.every(card => card.type === "button" && card.getAttribute("aria-label")))
    dom.window.close()
})

test("reveals a clicked card and starts the clock at zero", () => {
    const dom = createGame()
    const document = dom.window.document
    const firstCard = document.querySelector(".card")

    firstCard.click()

    assert.ok(firstCard.classList.contains("is-revealed"))
    assert.equal(document.querySelector("#current-time").textContent, "00:00")
    dom.window.close()
})

test("counts a matching pair as one move", () => {
    const dom = createGame()
    const document = dom.window.document
    const cards = [...document.querySelectorAll(".card")]
    const pair = getGroups(cards)[0]

    pair[0].click()
    pair[1].click()

    assert.equal(document.querySelector("#moves").textContent, "1")
    assert.ok(pair.every(card => card.classList.contains("is-matched")))
    dom.window.close()
})

test("hides a mismatched pair and unlocks the board", async () => {
    const dom = createGame()
    const document = dom.window.document
    const cards = [...document.querySelectorAll(".card")]
    const groups = getGroups(cards)
    const pair = [groups[0][0], groups[1][0]]

    pair[0].click()
    pair[1].click()
    assert.equal(document.querySelector("#moves").textContent, "1")
    assert.ok(pair.every(card => card.classList.contains("is-revealed")))

    await new Promise(resolve => dom.window.setTimeout(resolve, 850))

    assert.ok(pair.every(card => !card.classList.contains("is-revealed")))
    assert.equal(document.querySelector("#game-status").textContent, "À vous de jouer.")
    const nextCard = cards.find(card => !pair.includes(card))
    nextCard.click()
    assert.ok(nextCard.classList.contains("is-revealed"))
    dom.window.close()
})

test("solves the remaining pairs without changing the best time", async () => {
    const dom = createGame()
    const document = dom.window.document
    getGroups([...document.querySelectorAll(".card")]).forEach(pair => {
        pair[0].click()
        pair[1].click()
    })
    const bestTime = document.querySelector("#best-time").textContent
    document.querySelector("#restart").click()

    const groups = getGroups([...document.querySelectorAll(".card")])

    assert.equal(bestTime, "00:00")
    groups[0][0].click()
    groups[0][1].click()
    groups[1][0].click()
    groups[2][0].click()

    dom.window.solveGame()

    assert.ok([...document.querySelectorAll(".card")].every(card =>
        card.classList.contains("is-matched")))
    assert.equal(document.querySelector("#moves").textContent, "9")
    assert.equal(document.querySelector("#best-time").textContent, bestTime)
    assert.equal(document.querySelector("#game-status").textContent, "Partie résolue automatiquement.")

    await new Promise(resolve => dom.window.setTimeout(resolve, 850))

    assert.equal(document.querySelector("#game-status").textContent, "Partie résolue automatiquement.")
    assert.ok([...document.querySelectorAll(".card")].every(card =>
        card.classList.contains("is-matched")))

    document.querySelector("#restart").click()
    dom.window.close()
})

test("restarts the game while keeping the completed-game record", () => {
    const dom = createGame()
    const document = dom.window.document
    const cards = [...document.querySelectorAll(".card")]
    getGroups(cards).forEach(pair => {
        pair[0].click()
        pair[1].click()
    })
    const originalBest = document.querySelector("#best-time").textContent

    assert.equal(originalBest, "00:00")
    document.querySelector("#restart").click()

    assert.equal(document.querySelectorAll(".card").length, 16)
    assert.equal(document.querySelector("#moves").textContent, "0")
    assert.equal(document.querySelector("#current-time").textContent, "00:00")
    assert.equal(document.querySelector("#best-time").textContent, originalBest)
    dom.window.close()
})
