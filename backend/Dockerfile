FROM golang:1.27.5-trixie AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /api ./cmd/api

# Contains no shell or package manager, and doesn't run as root.
FROM gcr.io/distroless/static-debian13:nonroot
COPY --from=build /api /api
ENV GIN_MODE=release
EXPOSE 8080
ENTRYPOINT ["/api"]
