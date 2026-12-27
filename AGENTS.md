For web apps and interactive simulations:

- Translate the brief into observable behaviors. Identify the hardest
  requirement and a concrete test that would reveal a wrong implementation.
- Build the smallest working path from user input through application state
  to visible output. Run it in the browser early.
- Exercise the main workflow through real controls. Check a default case,
  a boundary case, and a sequence of actions that could leave stale state.
- Inspect a desktop and a narrow viewport. Check the primary action,
  readability, clipped controls, and keyboard operation. Inspect screenshots
  when image input is available.
- When a check fails, state the expected and observed result, fix the cause,
  and rerun that check.
- Open the exact artifact the user will receive. Verify its requested
  packaging and runtime constraints, and identify anything still untested.
