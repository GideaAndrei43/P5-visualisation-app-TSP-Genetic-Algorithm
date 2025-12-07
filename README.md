# Algoritm Genetic - Problema Traveling Salesman (TSP)

![Screenshot proiect](screenshot.png)  

Acest proiect implementează un **algoritm genetic** pentru rezolvarea problemei **Traveling Salesman (TSP)** folosind **JavaScript** și **p5.js**. Algoritmul caută cel mai scurt drum care vizitează toate orașele o singură dată și se întoarce la punctul de start.

---

## Funcționalități

- Generare aleatorie de orașe pe canvas.
- Setarea parametrilor algoritmului prin interfață:
  - Număr de orașe
  - Dimensiunea populației
  - Număr de generații
  - Rata de crossover
  - Aplicarea mutațiilor
  - Metoda de selecție: Elitism, Turneu, Ruletă
- Vizualizarea:
  - Drumurile populației (albastru transparent)
  - Cel mai bun drum găsit (roșu)
- Statistici adiționale:
  - Distanța minimă găsită
  - Generația în care s-a găsit drumul optim
  - Timpul de rulare
  - Număr de orașe și dimensiunea populației
  - Stare: Rulează / Pauză

---

## Instalare și rulare

1. Clonează repository-ul:

```bash
git clone https://github.com/username/tsp-evolution.git
cd tsp-evolution
