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
1. [ ] Eliminating the need for cloud infrastructure
	> Incorrect. Platform Engineering still relies on cloud infrastructure.
1. [ ] Replacing continuous integration systems
	> Incorrect. Platform Engineering typically provides standardized CI/CD, not replaces it.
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
1. [ ] Platform team does all the operational work while application teams only write code
	> Incorrect. Application teams still own their CI/CD, infrastructure usage, and application evolution.
1. [ ] They are completely separate with no interaction
	> Incorrect. Platform teams build for application teams and should collaborate closely.
1. [ ] Application teams report to the platform team
	> Incorrect. They are peer teams with different responsibilities.

`;

export { rawQuizdown };
