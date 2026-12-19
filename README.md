# Soli Stack

[stack.solisoft.net](https://stack.solisoft.net) is a Soli MVC site presenting six tools, an interactive CPU and memory comparison and an order delivery simulation.

Run `./serve.sh 5011 1` for local development. Run `scripts/verify` with Soli, Node.js and curl to lint and smoke-test the production server.

The [benchmark tables](https://soli.solisoft.net/docs/getting-started/benchmarks) supply application CPU per request for DB + HTML with SoliDB query caching off and separately measured memory under load. Update the fallback markup and JavaScript together when refreshing the results.

GitHub Actions verifies pull requests and pushes to main. Only a verified main revision can trigger production. The restricted SSH command on the host runs a separately installed copy of `scripts/deploy-s1`. The server retains its own app.infos after initial provisioning. To roll back, revert the change on main and let the workflow deploy the revert.
