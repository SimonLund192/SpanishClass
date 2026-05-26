---
id: SPA-001
title: Pin arm64-compatible postgres image
priority: low
created: 2026-05-26
---

`docker compose up -d` works, but Docker warns:

```
The requested image's platform (linux/amd64) does not match
the detected host platform (linux/arm64/v8) and no specific
platform was requested
```

`postgres:16-alpine` resolves to a `linux/amd64` build on this Mac
(Apple Silicon), so the container runs under Rosetta. Functionally
fine for local dev, slightly slower than native arm64.

To silence the warning and run native, update `docker-compose.yml`
to use a multi-arch tag or explicit arm64 image. Verify with:

```
docker inspect postgres:<tag> | grep Architecture
```

Not urgent — Postgres performance is not a bottleneck for local dev.
