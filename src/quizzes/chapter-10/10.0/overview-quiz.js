const rawQuizdown = `
---
shuffleAnswers: true
shuffleQuestions: true
---

# What is an Internal Developer Platform (IDP)?

1. [x] A self-service tool that offers application teams standardized ways to accomplish common tasks
	> Correct. An IDP provides self-service tools that adhere to organizational standards and best practices.
1. [ ] A replacement for DevOps engineers in an organization, due to the prevalence of automation in the workplace
	> Incorrect. Platform Engineering complements DevOps, it doesn't replace DevOps engineers on cross-functional teams.
1. [ ] A standardized Kubernetes environment provisioned through infrastructure-as-code, with guardrails for networking, access, and cost.
	> Incorrect: This describes infrastructure that the platform is built on. It says nothing about developer-facing abstraction or workflows.
1. [ ] A centrally governed set of approved tools and processes that every team must use to ensure compliance and consistency.
	> Incorrect: Golden paths are meant to be the easiest option, not a requirement, and the platform team treats developers as customers who can opt out.

# What are "golden paths" (or paved pathways) in Platform Engineering?

1. [x] Pre-built templates for common tasks that bake in best practices
	> Correct. Golden paths provide standardized starting points that integrate nicely into the organization's platform.
1. [ ] A standardized workflow that all teams must follow, enforced through the platform, so that every service is built and deployed consistently.
	> Incorrect. A Golden Path is a recommended workflow, not a mandatory one. Teams can opt out if they have a good reason.
1. [ ] A vetted architectural blueprint showing how components such as services, data stores, and networking should be assembled for common workloads
	> Incorrect. This is a static artifact. It tells you what good looks like but doesn't provide the supported, automated route to get there.
1. [ ] Written runbooks that walk on-call engineers through production incidents
	> Incorrect. Golden paths cover how software gets built and shipped, not incident response.

# What problem does Platform Engineering primarily solve?

1. [x] Reducing cognitive load and complexity sprawl
	> Correct. Platform Engineering addresses the complexity that comes from each team solving the same problems differently.
1. [ ] Controlling cloud costs by giving teams visibility into their spending and enforcing limits on provisioned resources
	> Incorrect. Cost controls can be built into a platform, but they are a benefit, not the core problem.
1. [ ] Improving production reliability by standardizing how services are monitored, deployed, and recovered after incidents
	> Incorrect. Reliability can improve as a side effect, but the primary problem is developer overload and inconsistency.
1. [ ] Removing the need for application testing through platform-level quality checks
	> Incorrect. Testing is still essential regardless of platform engineering.

# Why should a platform be treated as a product?

1. [x] Because adoption is voluntary, so the platform must be built around user needs and measured by usage and satisfaction.
	> Correct. Treating the platform as a product ensures internal adoption by making it a joy to use.
1. [ ] Because a well-run internal platform can later be packaged and offered to external customers as a commercial product.
	> Incorrect. An IDP is for internal users, not external sales.
1. [ ] Platforms compete for adoption among engineers with other tools and services, so they need to be held to the same standards as commercial products
	> Incorrect. The platform team is not competing with other tools, but rather providing a curated set of tools for internal teams.
1. [ ] So that responsibilities are cleanly divided, with the platform team as a service provider whose contract with application teams defines what it will and won't deliver.
	> Incorrect. Treating the platform as a product means working closely with developers to learn what they need, not walling the two teams off from each other.

# What is the relationship between a Platform team and application teams?

1. [x]  Platform team provides the tools, application teams use and extend them
	> Correct. Platform teams ensure well-configured tools while application teams use them and evolve them as needed.
1. [ ] Application teams submit requests, and the platform team fulfills them as a shared service desk
	> Incorrect. Developers self-serve through the platform rather than waiting on a team to fulfill requests.
1. [ ] Platform team runs application teams' services in production so developers can focus only on writing code
	> Incorrect: Application teams still own their services and operate them, using the platform to make that easier.
1. [ ] Platform team owns the tools end to end, and application teams consume them as provided without modifying them
	> Incorrect. Application teams can extend and contribute to the platform, and aren't limited to consuming it as-is.

`;

export { rawQuizdown };
