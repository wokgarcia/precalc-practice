// config.js
// The one list of every unit and topic in the app.
//
// To add a topic:
//   1. Make a file called topics/<id>.js
//   2. Add { id: "<id>", title: "..." } to a unit below
//
// A unit with no topics stays hidden until class notes reach it.
// Unit titles are kept short so they fit in the menu on a phone.

var CONFIG = {
  units: [
    {
      title: "Unit 1: Polynomial & Rational",
      topics: []
    },
    {
      title: "Unit 2: Exponential & Log",
      topics: []
    },
    {
      title: "Unit 3: Trig & Polar",
      topics: [
        { id: "degrees-radians", title: "Degrees ↔ Radians" }
      ]
    },
    {
      title: "Unit 4: Parameters, Vectors, Matrices",
      topics: []
    }
  ]
};
