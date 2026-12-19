package main

import (
	"encoding/json"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"sync"
)

// Each launch gets a new loopback port. Keep preferences with this library,
// independent of browser origins. Do not accept cross-site form submissions.
func preferences(dir string) http.HandlerFunc {
	var mu sync.Mutex
	path := filepath.Join(dir, "viewer-settings.json")
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("X-ThunderTac") != "settings" || (r.Header.Get("Origin") != "" && r.Header.Get("Origin") != "http://"+r.Host) {
			http.Error(w, "local viewer only", 403)
			return
		}
		mu.Lock()
		defer mu.Unlock()
		switch r.Method {
		case "GET":
			raw, err := os.ReadFile(path)
			if os.IsNotExist(err) {
				writeJSON(w, struct{}{})
				return
			}
			if err != nil || !json.Valid(raw) {
				http.Error(w, "settings unavailable", 500)
				return
			}
			writeJSON(w, json.RawMessage(raw))
		case "PUT":
			raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 32768))
			var obj map[string]json.RawMessage
			if err != nil || json.Unmarshal(raw, &obj) != nil || obj == nil {
				http.Error(w, "invalid settings", 400)
				return
			}
			if err := savePreferences(dir, path, raw); err != nil {
				http.Error(w, "could not save settings", 500)
				return
			}
			w.WriteHeader(http.StatusNoContent)
		default:
			w.WriteHeader(http.StatusMethodNotAllowed)
		}
	}
}

func savePreferences(dir, path string, data []byte) error {
	if err := os.MkdirAll(dir, 0700); err != nil {
		return err
	}
	f, err := os.CreateTemp(dir, ".settings-*")
	if err != nil {
		return err
	}
	defer os.Remove(f.Name())
	_, err = f.Write(data)
	closeErr := f.Close()
	if err != nil {
		return err
	}
	if closeErr != nil {
		return closeErr
	}
	return os.Rename(f.Name(), path)
}
