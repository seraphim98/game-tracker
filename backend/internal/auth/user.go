package auth

type User struct {
	Issuer  string
	Subject string
	Scopes  []string
}
