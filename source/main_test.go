package main

import (
	"net/http/httptest"
	"strings"
	"testing"
)

func TestReadOnly(t *testing.T) {
	cpu := 32.0
	s := &sampler{history: []sample{{Metrics{CPU: &cpu}, 123}}}
	for _, tt := range []struct {
		method, path, host, origin string
		want                       int
		has                        string
	}{
		{"GET", "/", address, "", 200, "Oxygen"},
		{"GET", "/style.css", address, "", 200, "body"},
		{"GET", "/app.js", address, "", 200, "indexedDB"},
		{"GET", "/metrics", address, "", 200, `"CPU":32`},
		{"POST", "/metrics", address, "", 405, ""},
		{"GET", "/metrics", "other.test", "", 403, ""},
		{"GET", "/", address, "https://other.test", 403, ""},
		{"GET", "/main.go", address, "", 404, ""},
		{"GET", "/web/index.html", address, "", 404, ""},
	} {
		r := httptest.NewRequest(tt.method, "http://"+tt.host+tt.path, nil)
		r.Header.Set("Origin", tt.origin)
		w := httptest.NewRecorder()
		s.ServeHTTP(w, r)
		if w.Code != tt.want || !strings.Contains(w.Body.String(), tt.has) {
			t.Errorf("%v returned %d", tt, w.Code)
		}
	}
}
