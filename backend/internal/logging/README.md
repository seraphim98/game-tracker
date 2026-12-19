# logging

Writes one JSON line per request, to the console and to a file.

Each request gets a random ID. It is in the log line as `id` and in the response as the `X-Request-Id` header, so a failed call in the browser can be matched to its log line.

| Function | Use |
|---|---|
| `New` | Makes the logger. Fails if the log file can't be written |
| `Requests` | Logs each request when it finishes |
| `Panics` | Turns a panic into a 500 and logs the stack trace |
| `SetUser` | Adds the user's ID to the log line |

To log why a request failed, call `c.Error(err)`. The error becomes the log message and isn't sent to the caller.

| Status | Level |
|---|---|
| Below 400 | `INFO` |
| 400 to 499 | `WARN` |
| 500 and above | `ERROR` |

## What is never logged

Headers and bodies are left out, because they hold access tokens and personal data. Paths and query strings are logged, so never put anything secret in a URL.

## Storage

`LOG_FILE` sets the file. Without it, logs only go to the console, which is what AWS Lambda needs.

A file is compressed and replaced at 10 MB, and the 10 most recent old files are kept.
