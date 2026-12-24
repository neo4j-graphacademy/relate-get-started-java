# Relate Java Lab: Get Started with Relate in Java

This is the hands-on environment for the course **Get Started with Relate in Java**. It runs in your browser. You install nothing on your own computer.

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/neo4j-graphacademy/relate-get-started-java?quickstart=1)

The lessons are at [Get Started with Relate in Java](https://graphacademy.neo4j.com/courses/relate-get-started-java). Keep them open in one tab and this Codespace in another.

## What you need

A GitHub account. That is all.

Codespaces is free up to a monthly quota on personal accounts. This lab uses the smallest machine (2 cores). The course takes under an hour.

## Start the lab

1. Click **Open in GitHub Codespaces** above, then **Create codespace** (or **Resume** if you have one already).
2. Wait for the editor to load. The first start takes a minute or two.
3. Look at the terminal at the bottom of the window. It opens in the `lab` folder. If you see no terminal, press `` Ctrl+` `` or pick **Terminal > New Terminal** from the menu.
4. Run the check:

   ```bash
   lab-check
   ```

   Every line should say `ok`. Now start Lesson 1.

## Run the lesson code

The lessons give you two kinds of code.

**Commands** go in the terminal. Copy and paste them as written.

**Programs** start with "Save this as `src/main/java/Name.java`". Create the file from the terminal:

```bash
code src/main/java/Demo.java
```

The file opens in the editor. Paste the code and save with `Ctrl+S` (`Cmd+S` on a Mac). Then run it in the terminal by its class name:

```bash
mvn -q compile exec:java "-Dexec.mainClass=Demo"
```

Always run programs from the terminal in the `lab` folder. The lessons use paths like `./team.rl` and `import/works_on.csv`, and those are relative to the folder your terminal is in.

A few things are different here from a laptop:

| Lesson | What to know in this lab |
| --- | --- |
| 1. Install Relate for Java | The `pom.xml` is already in the `lab` folder and the Relate client is already downloaded. You can skip creating the `pom.xml` and go straight to `Version.java`. |
| 2. Run Your First Query | Write the program in `src/main/java`, as in Lesson 1. |
| 3. Seed Data From Different Sources | `RELATE_LOAD_CSV_DIR` is already set to the `lab/import` folder, so skip the step that sets it. Use the macOS and Linux tabs. |
| 4. Write and Read Data | Needs the `team.rl` from Lesson 3. Skipped it? Run `lab-seed 4`. |
| 5. Load a Graph From Two Sources | Asks for an empty database. Delete `team.rl`, or run `lab-reset -y` first. |
| 6. Write and Read With an Agent | Stay in the same folder. Skipped the challenge? Run `lab-seed 6`. Using an agent is optional. See below. |
| 7. Add Data, Then Ask Questions | Stay in the same folder. Skipped ahead? Run `lab-seed 7`. |

## Find your files

Open the **Explorer** (the top icon in the left bar) and expand `lab`. Your programs are in `src/main/java` and your CSV files are in `import`. Click one to edit it.

Files ending in `.rl` are databases. Do not open them in the editor. Read them with a Java program.

## Use an agent (optional)

Lessons 6 and 7 can use an AI coding agent. You can finish both without one. Lesson 7 gives a "Solution without an agent" for that step.

The `relate` command line tool is installed here, so the `relate skill install` command in Lesson 6 works with no agent installed. To have an agent use the skill, install an agent you already have an account for, the way its own docs describe, and start it in the `lab` folder.

Nothing in this lab needs an API key.

## Check that things work

```bash
lab-check          # Java, Maven, the Relate client and the lab folder
lab-check --full   # replays every lesson and challenge in a scratch folder
```

`lab-check --full` does not touch your files. This lab runs no servers and opens no ports, so there is nothing else to start or watch.

## Start over

| You want to | Run |
| --- | --- |
| Empty the lab folder | `lab-reset` |
| Empty it without the question | `lab-reset -y` |
| Rebuild the whole environment | Press `F1`, type **Codespaces: Rebuild Container**, press Enter |

`lab-reset` keeps the `pom.xml`. After it runs, run `cd "$LAB_DIR"` so your terminal is in a folder that still exists.

## Fix common problems

| You see | Do this |
| --- | --- |
| `storage locked` | Another program or terminal has that database open for writing. Stop it, then run yours again. |
| `database not found` | The `.rl` file is not in this folder. Run `ls` and `pwd`. Then `cd` to the `lab` folder, or run `lab-seed 4`, `lab-seed 6` or `lab-seed 7`. |
| `LOAD CSV file unavailable` | The CSV file must be directly inside the folder `RELATE_LOAD_CSV_DIR` names. Run `echo "$RELATE_LOAD_CSV_DIR"`, and check the file is there. |
| `LOAD CSV file unavailable: local files are not enabled` | `RELATE_LOAD_CSV_DIR` is not set in this terminal. Run `export RELATE_LOAD_CSV_DIR="$LAB_DIR/import"`. |
| `No plugin found for prefix 'exec'` | You ran `mvn` outside the `lab` folder. Run `cd "$LAB_DIR"`. |
| `ClassNotFoundException` or `Could not find or load main class` | The class name after `-Dexec.mainClass=` must match the file name, with no `.java`. |
| `ParameterMissing` | A `$name` in the statement has no key in the `Map` you passed. |
| A `CREATE` program doubled your data | `CREATE` always adds. Delete the `.rl` file and run the program once, or use `MERGE`. |
| The terminal opened somewhere else | Run `cd "$LAB_DIR"`. |
| Paste does nothing in the terminal | Your browser asks for clipboard permission the first time. Allow it, then paste again. |

## Work on your own machine

You can run the lab without a Codespace. You need Java 17 or later and Maven.

```bash
git clone https://github.com/neo4j-graphacademy/relate-get-started-java.git
cd relate-get-started-java/lab
export RELATE_LOAD_CSV_DIR="$PWD/import"
mvn -q compile exec:java "-Dexec.mainClass=Version"
```

On Windows PowerShell, set the variable with `$env:RELATE_LOAD_CSV_DIR = "$PWD\import"`. `lab-check`, `lab-reset` and `lab-seed` are bash scripts in `.devcontainer/bin` that run in the Codespace.

## Stop or delete your Codespace

A Codespace stops by itself after 30 minutes without activity. Your files stay.

To stop it now, click **Codespaces** in the bottom-left corner and pick **Stop Current Codespace**.

When you finish the course, delete it so it stops using your storage quota. Go to [github.com/codespaces](https://github.com/codespaces), click the `...` next to the Codespace, and pick **Delete**. Deleting removes everything in the `lab` folder.

## For maintainers

- `lab/pom.xml` pins the Relate client. The Dockerfile pins Maven and the `relate` command line tool by checksum.
- `.devcontainer/lesson-checks` is generated from the lessons. After a lesson changes, run `node tools/build_checks.mjs <path to modules/1-install-load-and-query>` from a machine with Java, Maven and Node. It replays every lesson and stops if a command does not print what its lesson shows.
- `.github/workflows/devcontainer-check.yml` builds the container and runs `lab-check --full` on every change and every week. A second weekly job replays the lessons against the newest Relate client on Maven Central.
