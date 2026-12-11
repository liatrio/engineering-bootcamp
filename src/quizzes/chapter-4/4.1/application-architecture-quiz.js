const rawQuizdown = `
---
shuffleQuestions: true
shuffleAnswers: true
---

# A team wants to run 10 copies (replicas) of their API instead of 2. What do you most need to know about the application first?

- [x] Whether it keeps session or cache state in memory
  > State held in one replica's memory is invisible to the others, so requests that land on a different replica behave differently.
- [ ] Which web framework and language it is written in
  > The framework rarely decides whether scaling out is safe. Where the state lives does.
- [ ] How many endpoints its OpenAPI document lists
  > The size of the API doesn't change whether replicas can share the work.
- [ ] Whether its container image runs as a non-root user
  > That is a security property worth checking, but it doesn't affect whether the app scales out correctly.

# Your team will run the same app in three environments, each with its own database password. What do you most need to know about the application?

- [x] How it reads its settings, such as env vars
  > If the app reads its settings from the environment, each environment can supply its own password without changing or rebuilding the code.
- [ ] Which database library it uses to send queries
  > The library talks to the database, but the question is where the password comes from.
- [ ] Whether its tests run against a real database
  > That matters for test quality, not for supplying a different password per environment.
- [ ] Which port its web server listens on by default
  > The port is one setting among many. The real question is how the app receives all of them.

# In the Company app, why does the browser send every request to the frontend-proxy instead of calling each service's port?

- [x] One origin means no CORS setup, and services can move freely
  > The proxy routes /api/<name> to the right service, so the browser never needs to know where each one runs.
- [ ] The proxy validates each request body before a service sees it
  > Validation happens inside each service. The proxy only routes.
- [ ] The proxy merges the responses from all services into one
  > Each request goes to exactly one service. The web app combines data itself.
- [ ] Services refuse any request that doesn't come through the proxy
  > Every service also answers on its own host port, such as 5102 for projects.

# The same "does this project exist?" check runs in a monolith and in a microservices app. What does only the microservices version have to handle?

- [x] The other side being slow, down, or unreachable
  > In a monolith the check is an in-process function call. Across services it's a network call, and networks fail.
- [ ] Rejecting a project ID that doesn't exist
  > Both versions must reject an unknown ID. Only the way the check reaches the project data changes.
- [ ] Shipping a new release when the check changes
  > Both need a deploy. The monolith redeploys everything at once, and the microservices app redeploys one service.
- [ ] Reading the project data from a database
  > Both read from a database. The difference is whether it's one shared database or the projects service's own.

# A teammate's coding agent generates a new service that works in every local test. What is the most valuable thing you bring to reviewing it?

- [x] Spotting hidden risks, such as state kept in memory
  > Generating code is cheap. Judging whether it opens a connection per request or loses state on restart still needs fundamentals.
- [ ] Rewriting it by hand so the team knows it isn't generated
  > Who typed the code doesn't matter. Whether it behaves correctly does.
- [ ] Checking that it follows the agent's default project layout
  > The team's own conventions matter more than any tool's default layout.
- [ ] Confirming the tests pass again on your own machine
  > The tests already pass. The risks are the behaviors those tests don't cover.
`;

export { rawQuizdown };
