package config

import (
	"strings"
	"testing"
)

func TestValidateAPIStartup(t *testing.T) {
	// Synthetic values only; length checking is not an entropy assessment.
	pepper := "synthetic-test-pepper-not-a-real-secret"
	tests := []struct {
		name string
		cfg  Config
		want string
	}{
		{"missing environment", Config{AuthMode: "disabled", HTTPAddr: "127.0.0.1:8080"}, "APP_ENV"},
		{"unknown environment", Config{Environment: "typo", AuthMode: "api-key", APIKeyPepper: pepper}, "APP_ENV"},
		{"missing auth mode", Config{Environment: "development"}, "AUTH_MODE"},
		{"unknown auth mode", Config{Environment: "production", AuthMode: "typo", APIKeyPepper: pepper}, "AUTH_MODE"},
		{"production disabled", Config{Environment: "production", AuthMode: "disabled", HTTPAddr: "127.0.0.1:8080"}, "disabled authentication"},
		{"staging disabled", Config{Environment: "staging", AuthMode: "disabled", HTTPAddr: "127.0.0.1:8080"}, "disabled authentication"},
		{"dev loopback", Config{Environment: "development", AuthMode: "disabled", HTTPAddr: "127.0.0.1:8080"}, ""},
		{"test ipv6 loopback", Config{Environment: "test", AuthMode: "disabled", HTTPAddr: "[::1]:8080"}, ""},
		{"dev wildcard rejected", Config{Environment: "development", AuthMode: "disabled", HTTPAddr: ":8080"}, "loopback"},
		{"dev public address rejected", Config{Environment: "development", AuthMode: "disabled", HTTPAddr: "0.0.0.0:8080"}, "loopback"},
		{"dev malformed listener", Config{Environment: "development", AuthMode: "disabled", HTTPAddr: "bad"}, "HTTP_ADDR"},
		{"dev compose", Config{Environment: "development", LocalCompose: true, AuthMode: "disabled", HTTPAddr: ":8080"}, ""},
		{"compose other address rejected", Config{Environment: "development", LocalCompose: true, AuthMode: "disabled", HTTPAddr: ":9000"}, "loopback"},
		{"compose production rejected", Config{Environment: "production", LocalCompose: true, AuthMode: "api-key", APIKeyPepper: pepper}, "RPD_LOCAL_COMPOSE"},
		{"enabled missing pepper", Config{Environment: "development", AuthMode: "api-key", APIKeyPepper: "   "}, "API_KEY_PEPPER"},
		{"production short pepper", Config{Environment: "production", AuthMode: "api-key", APIKeyPepper: "short-synthetic"}, "API_KEY_PEPPER"},
		{"production valid config guard", Config{Environment: "production", AuthMode: "api-key", APIKeyPepper: pepper}, ""},
		{"staging valid config guard", Config{Environment: "staging", AuthMode: "api_key", APIKeyPepper: pepper}, ""},
	}
	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			err := tc.cfg.ValidateAPIStartup()
			if tc.want == "" {
				if err != nil {
					t.Fatal(err)
				}
				return
			}
			if err == nil || !strings.Contains(err.Error(), tc.want) {
				t.Fatalf("expected error mentioning %s; got %v", tc.want, err)
			}
			if tc.cfg.APIKeyPepper != "" && strings.Contains(err.Error(), tc.cfg.APIKeyPepper) {
				t.Fatal("startup error exposed pepper")
			}
		})
	}
}

func TestLoadDoesNotDefaultToDisabledAuthentication(t *testing.T) {
	t.Setenv("APP_ENV", "")
	t.Setenv("AUTH_MODE", "")
	t.Setenv("HTTP_ADDR", "")
	t.Setenv("RPD_LOCAL_COMPOSE", "")
	cfg := Load()
	if cfg.Environment != "" || cfg.AuthMode != "" || cfg.LocalCompose || cfg.HTTPAddr != "127.0.0.1:8080" {
		t.Fatal("unexpected implicit startup configuration")
	}
	if cfg.ValidateAPIStartup() == nil {
		t.Fatal("missing explicit configuration must be rejected")
	}
}
