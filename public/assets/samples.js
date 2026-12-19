export const samples = {
  pattern: {
    description: "Connect each pin to its multiple around a circle. Try ×2 to draw a heart.",
    label: "Multiplier", variable: "factor", values: [2, 7, 19, 89], initial: 7,
  },
  sunflower: {
    description: "Turn a little between seeds. At 137.5°, the golden angle, spirals appear in both directions.",
    label: "Turn", variable: "turn", values: [137, 137.5, 138, 139], initial: 137.5,
    source: `let turn = 137.5

for i in 1..900
  let angle = i * turn % 360
  print([angle, i])
end`,
  },
  triangle: {
    description: "Pick a vertex and move halfway toward it. Repeat to grow a Sierpiński triangle. Change the step to widen or close the gaps.",
    label: "Step", variable: "step", values: [0.42, 0.5, 0.55, 0.62], initial: 0.5,
    source: `let step = 0.5
let seed = 42
let x = 0.0
let y = 0.0
let xs = [0, -1, 1]
let ys = [1, -0.73, -0.73]

for i in 1..3200
  seed = seed * 16807 % 2147483647
  let k = seed % 3
  x = x + step * (xs[k] - x)
  y = y + step * (ys[k] - y)
  print([x, y])
end`,
  },
  orbit: {
    description: "Plot a new point from the previous one using the Hénon map. Small changes to the first coefficient reshape the orbit.",
    label: "Coefficient", variable: "a", values: [1.2, 1.28, 1.36, 1.4], initial: 1.4,
    source: `let a = 1.4
let x = 0.0
let y = 0.0

for i in 1..3000
  let next = 1 - a * x * x + y
  y = 0.3 * x
  x = next
  print([x, y])
end`,
  },
};
