---
name: simulation-checks
description: Use when building or debugging a numerical simulation, animation, or WebGL renderer.
---

Identify the state variables, units, coordinate conventions, time step,
and approximations that affect the requested behavior.

Choose one limiting case with a known answer. Calculate the expected
result independently of the implementation. Fix the seed, elapsed time,
camera, and viewport when comparing runs.

For WebGL, collect shader compile and program link errors from the running
browser. Exercise a control and verify its effect on the rendered output.

For a real-time performance requirement, measure frame intervals after
warmup. Record resolution, renderer, median, and 95th percentile.
