# Relate Java Lab dev container.
# One container, no services. Everything the lessons need is Java, Maven and one jar.
FROM mcr.microsoft.com/devcontainers/java:3-21-bookworm

# The non-root user the base image ships with. Students work as this user.
ARG USERNAME=vscode
RUN id "${USERNAME}" >/dev/null 2>&1 \
    || { echo "User '${USERNAME}' is missing from the base image. Update USERNAME in the Dockerfile and remoteUser in devcontainer.json." >&2; exit 1; }

# Maven, pinned and checked by SHA-512. The base image ships without it.
# Checksum: https://archive.apache.org/dist/maven/maven-3/3.9.9/binaries/apache-maven-3.9.9-bin.tar.gz.sha512
ARG MAVEN_VERSION=3.9.9
ARG MAVEN_SHA512=a555254d6b53d267965a3404ecb14e53c3827c09c3b94b5678835887ab404556bfaf78dcfe03ba76fa2508649dca8531c74bca4d5846513522404d48e8c4ac8b
RUN if ! command -v mvn >/dev/null 2>&1; then \
      curl --fail --silent --show-error --location --proto '=https' --tlsv1.2 --retry 5 --retry-delay 2 --retry-all-errors \
        --output /tmp/maven.tar.gz \
        "https://archive.apache.org/dist/maven/maven-3/${MAVEN_VERSION}/binaries/apache-maven-${MAVEN_VERSION}-bin.tar.gz" \
      && echo "${MAVEN_SHA512}  /tmp/maven.tar.gz" | sha512sum --check --strict --status - \
      && tar -xzf /tmp/maven.tar.gz -C /opt \
      && ln -s "/opt/apache-maven-${MAVEN_VERSION}/bin/mvn" /usr/local/bin/mvn \
      && rm -f /tmp/maven.tar.gz; \
    fi \
    && mvn --version

# Pinned, checksum-verified relate in /usr/local/bin.
COPY .devcontainer/install-tools.sh /tmp/install-tools.sh
RUN bash /tmp/install-tools.sh && rm -f /tmp/install-tools.sh

# Helper commands and the recorded lesson checks that lab-check --full replays.
COPY .devcontainer/bin/ /usr/local/bin/
COPY .devcontainer/lesson-checks/ /usr/local/share/relate-lab/lesson-checks/
COPY lab/pom.xml /usr/local/share/relate-lab/pom.xml
COPY lab/.mvn/ /usr/local/share/relate-lab/.mvn/
RUN chmod 0755 /usr/local/bin/lab-check /usr/local/bin/lab-reset /usr/local/bin/lab-seed

# The message a student sees in their first terminal.
COPY .devcontainer/first-run-notice.txt /usr/local/etc/vscode-dev-containers/first-run-notice.txt

# Download the Relate client, JNA, Jackson and the Maven plugins into the student's
# own Maven cache, so the first lesson does not wait on the network. The program
# opens an in-memory database, which fails the build if the jar cannot load its engine.
USER ${USERNAME}
RUN mkdir /tmp/warm && cd /tmp/warm \
    && cp /usr/local/share/relate-lab/pom.xml . \
    && mkdir -p src/main/java \
    && printf '%s\n' \
       'public class Warm {' \
       '    public static void main(String[] args) {' \
       '        try (ai.relatedb.Database db = ai.relatedb.Database.open(":memory:")) {' \
       '            System.out.println("relate client loads");' \
       '        }' \
       '    }' \
       '}' > src/main/java/Warm.java \
    && mvn --batch-mode --quiet compile exec:java -Dexec.mainClass=Warm \
    && cd / && rm -rf /tmp/warm
