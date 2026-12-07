# Step 00: Readiness check notes

## Tool versions

Checked on 2026-12-07 in the workspace where Claude runs commands for this project.

| Tool           | Version  |
| -------------- | -------- |
| `node`         | v24.23.0 |
| `npm`          | 10.9.9   |
| `git`          | 2.34.1   |
| `npx wrangler` | 4.171.1  |

On my Mac, `node --version` prints v26.14.0.

## The seven checks

| Check                                      | Passed? | What I read                                                                   |
| ------------------------------------------ | ------- | ----------------------------------------------------------------------------- |
| 1. Git and GitHub                          | YES     | github setup and git repo clone. Managing git repo branches, commits and push |
| 2. The terminal                            | YES     | checking the versions of node, npm, wrangler                                  |
| 3. Reading TypeScript                      | YES     | checking the type check, async/await and zod.                                 |
| 4. HTTP, JSON and APIs                     | YES     | checking the requests, status codes and bearer token                          |
| 5. SQL basics                              | YES     | the keys, joints and Group by clause                                          |
| 6. Keeping secrets safe                    | YES     | env variables .dev.vars, wrangler secrets and rotations.                      |
| 7. Working with Claude in a Claude project | YES     | claude permissions and skills                                                 |

Most of this was familiar from my day job but setting up the project properly was a useful reset. The secrets and permissions checks were a good reminder that a rule in a prompt is not the same as real access control. I am ready to start step 01 and build my first MCP server. thank you.
