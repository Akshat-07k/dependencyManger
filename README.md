# Dependency Manager

Windows desktop-local Maven project comparison, hierarchy and report viewer. Run the Spring Boot server and React production UI together from this repository.

## Start

Double-click `Start.cmd` or run `.\Start.cmd` in PowerShell. Once Spring Boot has started, open **http://127.0.0.1:8080/DependencyManager/** (use this exact address, not localhost). Press Ctrl+C to stop.

- First build: install JDK 17 and Node.js with npm (tested with Node 24). Set `JAVA_HOME` or put Java on PATH. The launcher can also use the adjacent MavenAnalyzer JDK. No global Maven or separate Tomcat is needed.
- The launcher builds missing outputs automatically. An internet connection is required for initial dependency downloads, remote report viewing and Maven Central lookups.
- After editing source, stop the server and run `.\Start.cmd build`, then `.\Start.cmd`. Keep `client/build/` alongside the server; it is served from disk.
- To test with the server stopped, run `node smoke.cjs` from this directory. Optionally pass a second absolute POM file path. The test starts and stops a temporary server on port 8080.

## Try it

In Dependency Manager enter absolute paths to trusted `pom.xml` files, oldest first. For example, use this repository's `pom.xml` and a copy of another project's POM. Use Hierarchy Manager for dependency trees. Report View expects compatible HTML report URLs, not POM paths.

Keep this local. Do not expose it on a network or use a reverse proxy. Update operations modify real files, and Build runs the selected project's `mvnw.cmd clean install -DskipTests=true`. Use only trusted projects and report URLs. Back up files before applying updates. The application is not designed for multi-user or hosted deployment.
