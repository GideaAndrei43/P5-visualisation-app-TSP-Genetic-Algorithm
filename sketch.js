let cities = [];
let population = [];
let bestEver;
let recordDistance;
let generations = 0;
let maxGenerations = 500;

// Parametri UI
let numCitiesInput, popSizeInput, generationsInput, crossoverInput, mutationCheckbox;
let selectionMethodSelect;
let startButton, pauseButton, resetButton;

let running = false;

// Parametri algoritm
let numCities = 10;
let popSize = 50;
let crossoverRate = 0.9;
let useMutation = true;
let selectionMethod = "turneu";

function setup() {
  createCanvas(900, 600);
  frameRate(30);

  let uiX = width - 260;

  createP("Număr orașe:").position(uiX, 7).style("font-family", "Helvetica").style("color", "#333");
  numCitiesInput = createInput("10").position(uiX, 40).style("padding", "5px").style("width", "100px");

  createP("Dimensiune populație:").position(uiX, 67).style("font-family", "Helvetica").style("color", "#333");
  popSizeInput = createInput("50").position(uiX, 100).style("padding", "5px").style("width", "100px");

  createP("Număr generații:").position(uiX, 126).style("font-family", "Helvetica").style("color", "#333");
  generationsInput = createInput("500").position(uiX, 160).style("padding", "5px").style("width", "100px");

  createP("Rata de crossover (0-1):").position(uiX, 186).style("font-family", "Helvetica").style("color", "#333");
  crossoverInput = createInput("0.9").position(uiX, 220).style("padding", "5px").style("width", "100px");

  mutationCheckbox = createCheckbox("Aplică mutație", true).position(uiX, 250).style("font-family", "Helvetica").style("color", "#333");

  createP("Metoda selecție:").position(uiX, 275).style("font-family", "Helvetica").style("color", "#333");
  selectionMethodSelect = createSelect().position(uiX, 310).style("padding", "5px").style("width", "110px");
  selectionMethodSelect.option("Elitism");
  selectionMethodSelect.option("Turneu");
  selectionMethodSelect.option("Ruleta");
  selectionMethodSelect.selected("Turneu");

  startButton = createButton("Start algoritm").position(uiX, 340).style("padding", "8px 12px").style("background-color", "#000000ff").style("color", "white").style("border-radius", "6px");
  startButton.mousePressed(startAlgorithm);

  pauseButton = createButton("Pauză/Continuă").position(uiX, 380).style("padding", "8px 12px").style("background-color", "#5d9470ff").style("color", "white").style("border-radius", "6px");
  pauseButton.mousePressed(() => running = !running);

  resetButton = createButton("Reset").position(uiX+150, 365).style("padding", "8px 12px").style("background-color", "#ff9792ff").style("color", "white").style("border-radius", "6px");
  resetButton.mousePressed(resetAlgorithm);

  resetAlgorithm();
}

function startAlgorithm() {
  // Preluare parametri din UI
  let newNumCities = max(2, int(numCitiesInput.value()));
  let newPopSize = max(2, int(popSizeInput.value()));
  maxGenerations = max(1, int(generationsInput.value()));
  crossoverRate = constrain(float(crossoverInput.value()), 0, 1);
  useMutation = mutationCheckbox.checked();
  selectionMethod = selectionMethodSelect.value().toLowerCase();

  // Regenerare orașe dacă numărul s-a schimbat
  if (newNumCities !== numCities) {
    numCities = newNumCities;
    generateCities();
    generatePopulation(); // populația trebuie regenerată pentru noile orașe
  }

  // Regenerare populație dacă dimensiunea s-a schimbat
  if (newPopSize !== popSize) {
    popSize = newPopSize;
    generatePopulation();
  }

  // Reset parametri algoritm
  recordDistance = Infinity;
  bestEver = null;
  generations = 0;
  running = true;
}

function resetAlgorithm() {
  cities = [];
  population = [];
  bestEver = null;
  recordDistance = Infinity;
  generations = 0;
  running = false;
  generateCities();
  generatePopulation();
}

function generateCities() {
  cities = [];
  for (let i = 0; i < numCities; i++) {
    cities.push(createVector(random(50, width - 300), random(50, height - 50)));
  }
}

function generatePopulation() {
  population = [];
  for (let i = 0; i < popSize; i++) {
    let order = [];
    for (let j = 0; j < cities.length; j++) order.push(j);
    population.push(shuffle(order));
  }
}

function draw() {
  // Gradient de fundal
  for (let y = 0; y < height; y++) {
    let inter = map(y, 0, height, 0, 1);
    stroke(lerpColor(color(245), color(220), inter));
    line(0, y, width, y);
  }

  if (running && generations < maxGenerations) {
    nextGeneration();
    generations++;
  }

  drawPopulation();
  drawCities();
  drawStats();
}

function nextGeneration() {
  if (population.length === 0) return;

  let distances = population.map(order => totalDistance(order));
  let minDist = Math.min(...distances);
  let bestIndex = distances.indexOf(minDist);

  if (minDist < recordDistance) {
    recordDistance = minDist;
    bestEver = [...population[bestIndex]];
  }

  let newPop = [];

  if (selectionMethod === "elitism") {
    if (bestEver) newPop.push([...bestEver]);
  }

  while (newPop.length < popSize) {
    let parentA, parentB;

    if (selectionMethod === "turneu") {
      parentA = tournamentSelection(population, distances);
      parentB = tournamentSelection(population, distances);
    } else if (selectionMethod === "ruleta") {
      parentA = rouletteSelection(population, distances);
      parentB = rouletteSelection(population, distances);
    } else if (selectionMethod === "elitism") {
      parentA = population[floor(random(popSize))];
      parentB = population[floor(random(popSize))];
    }

    let child = crossover(parentA, parentB);
    if (useMutation) mutate(child);
    newPop.push(child);
  }

  population = newPop;
}

function tournamentSelection(pop, distances) {
  let tournamentSize = min(5, pop.length);
  let best = floor(random(pop.length));
  for (let i = 0; i < tournamentSize - 1; i++) {
    let contestant = floor(random(pop.length));
    if (distances[contestant] < distances[best]) best = contestant;
  }
  return [...pop[best]];
}

function rouletteSelection(pop, distances) {
  let maxDistance = Math.max(...distances);
  let fitness = distances.map(d => maxDistance - d + 1);
  let sumFitness = fitness.reduce((a, b) => a + b, 0);
  let r = random(sumFitness);
  let acc = 0;
  for (let i = 0; i < fitness.length; i++) {
    acc += fitness[i];
    if (acc >= r) return [...pop[i]];
  }
  return [...pop[0]];
}

function totalDistance(order) {
  let sum = 0;
  for (let i = 0; i < order.length - 1; i++) {
    sum += dist(cities[order[i]].x, cities[order[i]].y, cities[order[i + 1]].x, cities[order[i + 1]].y);
  }
  sum += dist(cities[order[order.length - 1]].x, cities[order[order.length - 1]].y, cities[order[0]].x, cities[0].y);
  return sum;
}

function drawPopulation() {
  strokeWeight(1);
  let numToShow = min(5, population.length);
  for (let i = 0; i < numToShow; i++) {
    stroke(0, 100, 255, 30);
    noFill();
    beginShape();
    for (let idx of population[i]) vertex(cities[idx].x, cities[idx].y);
    endShape(CLOSE);
  }

  if (bestEver) {
    stroke(255, 0, 0, 200);
    strokeWeight(4);
    noFill();
    beginShape();
    for (let idx of bestEver) vertex(cities[idx].x, cities[idx].y);
    endShape(CLOSE);
  }
}

function drawCities() {
  for (let i = 0; i < cities.length; i++) {
    fill(50);
    noStroke();
    ellipse(cities[i].x, cities[i].y, 14, 14);
    fill(255);
    textSize(12);
    textAlign(CENTER, CENTER);
    text(i, cities[i].x, cities[i].y);
  }
}

function drawStats() {
  fill(255, 255, 255, 200);
  noStroke();
  rect(width - 260, height - 160, 250, 150, 12);

  fill(0);
  textSize(16);
  textAlign(LEFT, TOP);
  text("Generație: " + generations + " / " + maxGenerations, width - 250, height - 150);
  text("Distanță minimă: " + (recordDistance != Infinity ? nf(recordDistance, 0, 2) : "-"), width - 250, height - 120);
  text("Orașe: " + cities.length + " | Populație: " + population.length, width - 250, height - 90);
  text("Metodă selecție: " + selectionMethod, width - 250, height - 60);

  fill(running ? color(0, 200, 0) : color(200, 0, 0));
  text(running ? "● RULEAZĂ" : "● PAUZĂ", width - 250, height - 30);
}

function crossover(parentA, parentB) {
  if (random(1) > crossoverRate) return [...parentA];

  let start = floor(random(parentA.length));
  let end = floor(random(start + 1, parentA.length + 1));
  let child = Array(parentA.length).fill(-1);

  for (let i = start; i < end; i++) child[i] = parentA[i];

  let current = end % parentA.length;
  for (let gene of parentB) {
    if (!child.includes(gene)) {
      child[current] = gene;
      current = (current + 1) % parentA.length;
    }
  }
  return child;
}

function mutate(order) {
  for (let i = 0; i < order.length; i++) {
    if (random(1) < 0.02) {
      let j = floor(random(order.length));
      [order[i], order[j]] = [order[j], order[i]];
    }
  }
}
