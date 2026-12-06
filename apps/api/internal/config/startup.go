package config

import (
	"errors"
	"net"
	"strings"
)

// ValidateAPIStartup is called before opening infrastructure connections or
// starting the API listener. It is a configuration guard, not release approval.
func (c Config) ValidateAPIStartup() error {
	env := strings.ToLower(strings.TrimSpace(c.Environment))
	switch env {
	case "development", "test", "staging", "production":
	default:
		return errors.New("APP_ENV must be explicitly set to development, test, staging or production")
	}
	if c.LocalCompose && env != "development" {
		return errors.New("RPD_LOCAL_COMPOSE is allowed only for development")
	}

	switch strings.ToLower(strings.TrimSpace(c.AuthMode)) {
	case "disabled":
		if env != "development" && env != "test" {
			return errors.New("disabled authentication is restricted to local development or test")
		}
		host, _, err := net.SplitHostPort(c.HTTPAddr)
		if err != nil {
			return errors.New("HTTP_ADDR must be a valid host:port listener")
		}
		ip := net.ParseIP(host)
		if ip != nil && ip.IsLoopback() {
			return nil
		}
		// The tracked development Compose file binds published ports to host
		// loopback. This explicit opt-in does not verify external networking.
		if c.LocalCompose && c.HTTPAddr == ":8080" {
			return nil
		}
		return errors.New("disabled authentication requires a loopback listener or explicit local Compose configuration")
	case "api-key", "api_key", "apikey", "enabled":
		if strings.TrimSpace(c.APIKeyPepper) == "" {
			return errors.New("API_KEY_PEPPER is required when authentication is enabled")
		}
		if (env == "production" || env == "staging") && len(strings.TrimSpace(c.APIKeyPepper)) < 32 {
			return errors.New("API_KEY_PEPPER must contain at least 32 bytes in staging or production")
		}
		return nil
	default:
		return errors.New("AUTH_MODE must be explicitly set to disabled or api-key")
	}
}
