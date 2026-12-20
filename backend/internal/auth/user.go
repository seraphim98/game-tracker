package auth

import "slices"

type User struct {
	Issuer  string
	Subject string
	Scopes  []string
	Roles   []string
}

func (u User) HasScope(scope string) bool {
	return slices.Contains(u.Scopes, scope)
}

func (u User) HasRole(role string) bool {
	return slices.Contains(u.Roles, role)
}
