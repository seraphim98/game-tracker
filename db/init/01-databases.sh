#!/bin/sh
# Gives Keycloak and the games API a database and login each, so neither can read the other's data.
set -eu

for name in keycloak games; do
  case "$name" in
    keycloak) password="$KEYCLOAK_DB_PASSWORD" ;;
    games) password="$GAMES_DB_PASSWORD" ;;
  esac
  psql -v ON_ERROR_STOP=1 -U postgres -v name="$name" -v password="$password" <<'SQL'
CREATE ROLE :"name" LOGIN PASSWORD :'password';
CREATE DATABASE :"name" OWNER :"name";
REVOKE ALL ON DATABASE :"name" FROM PUBLIC;
SQL
done
