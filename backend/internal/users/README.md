# users

Our own record of each person, and the profile they can change.

`ID` turns the identity from a verified token into our own user ID, creating the user on their first request. Everything a person owns refers to that ID.

| Request | Scope | Success |
|---|---|---|
| `GET /api/profile` | `games:read` | 200 with `{"picture": "ghost"}`, or `null` if none is chosen |
| `PUT /api/profile` | `games:write` | 200; `null` removes the picture |

Both only ever act on the person making the request, so there is no ID to send.

A picture is a name of up to 30 lowercase letters, never a link or a file. The front end owns the set of pictures and shows initials for a name it doesn't know.
