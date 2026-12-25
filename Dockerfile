ARG RUST_IMAGE=rust:1.85-alpine
FROM ${RUST_IMAGE} AS builder
RUN apk add --no-cache musl-dev
WORKDIR /app

COPY Cargo.toml ./
COPY crates/protocol crates/protocol
COPY crates/server crates/server
COPY crates/server_core crates/server_core
COPY crates/dedicated_v3 crates/dedicated_v3
COPY web web
# Minimal stub for workspace client member so cargo resolves workspace cleanly
RUN mkdir -p crates/client/src && \
    printf '[package]\nname="pixel-tavern"\nversion="0.1.0"\nedition="2021"\n' > crates/client/Cargo.toml && \
    printf 'fn main() {}\n' > crates/client/src/main.rs

# Build with explicit --target so proc-macros compile for host while final binary links statically with musl
RUN HOST_TARGET=$(rustc -vV | awk '/^host:/{print $2}') && \
    RUSTFLAGS="-C target-feature=+crt-static" cargo build --release --target "${HOST_TARGET}" -p pixel-tavern-server && \
    cp "target/${HOST_TARGET}/release/pixel-tavern-server" /pixel-tavern-server && \
    mkdir -p /data

FROM scratch
COPY --from=builder /pixel-tavern-server /pixel-tavern-server
COPY --from=builder /data /data

ENV BIND_ADDR=0.0.0.0:7777
ENV DATA_DIR=/data
ENV CLEANUP_GRACE_SECS=10

EXPOSE 7777
VOLUME ["/data"]
ENTRYPOINT ["/pixel-tavern-server"]
