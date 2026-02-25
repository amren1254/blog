# ── Backend Dockerfile ────────────────────────────────────────────────────
FROM golang:1.23-alpine AS builder

RUN apk add --no-cache ca-certificates

WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o charger-api ./cmd/server

# ── Runtime image ─────────────────────────────────────────────────────────
FROM alpine:latest
RUN apk add --no-cache ca-certificates

WORKDIR /app
COPY --from=builder /app/charger-api .
COPY .env.example .env

RUN mkdir -p uploads

EXPOSE 8080
CMD ["./charger-api"]
