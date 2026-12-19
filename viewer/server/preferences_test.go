package main

import (
	"net/http/httptest"
	"strings"
	"testing"
)

func TestPreferences(t *testing.T) {
	dir := t.TempDir()
	call := func(method, body, origin string, status int) string {
		req := httptest.NewRequest(method, "http://127.0.0.1:9000/api/preferences", strings.NewReader(body))
		req.Header.Set("Origin", origin)
		req.Header.Set("X-ThunderTac", "settings")
		w := httptest.NewRecorder()
		preferences(dir)(w, req)
		if w.Code != status {
			t.Fatalf("got %d want %d", w.Code, status)
		}
		return strings.TrimSpace(w.Body.String())
	}
	local := "http://127.0.0.1:9000"
	if call("GET", "", local, 200) != "{}" {
		t.Fatal("initial settings")
	}
	call("PUT", "{}", local, 204)
	call("PUT", `{"air":"BVR"}`, local, 204)
	call("PUT", "{", local, 400)
	call("PUT", strings.Repeat("a", 33000), local, 400)
	call("PUT", "{}", "https://example.com", 403)
	if call("GET", "", local, 200) != `{"air":"BVR"}` {
		t.Fatal("lost settings")
	}
}
