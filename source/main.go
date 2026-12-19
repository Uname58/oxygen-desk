// Oxygen Desk serves a read-only, local UI. No user records are sent to this process.
package main

import (
	"embed"
	"encoding/json"
	"fmt"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"sync"
	"time"
)

//go:embed web/index.html web/style.css web/app.js
var files embed.FS

const address = "127.0.0.1:17861"
const home = "http://" + address + "/"

type Metrics struct {
	CPU, RAM, GPU   *float64
	UsedGB, TotalGB float64
	GPUName         string
}
type sample struct {
	Metrics
	At int64
}
type sampler struct {
	sync.Mutex
	history []sample
}

func (s *sampler) run() {
	timer := time.NewTicker(3 * time.Second)
	defer timer.Stop()
	for {
		current := sample{readMetrics(), time.Now().UnixMilli()}
		s.Lock()
		s.history = append(s.history, current)
		if len(s.history) > 21 {
			s.history = s.history[1:]
		}
		s.Unlock()
		<-timer.C
	}
}
func (s *sampler) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Header().Set("Referrer-Policy", "no-referrer")
	w.Header().Set("Cross-Origin-Resource-Policy", "same-origin")
	w.Header().Set("Content-Security-Policy", "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
	if r.Host != address || (r.Header.Get("Origin") != "" && r.Header.Get("Origin") != "http://"+address) || r.Header.Get("Sec-Fetch-Site") == "cross-site" {
		http.Error(w, "Local access only", http.StatusForbidden)
		return
	}
	if r.Method != "GET" {
		w.Header().Set("Allow", "GET")
		http.Error(w, "GET only", http.StatusMethodNotAllowed)
		return
	}
	var path string
	switch r.URL.Path {
	case "/":
		path = "web/index.html"
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
	case "/app.js":
		path = "web/app.js"
		w.Header().Set("Content-Type", "text/javascript; charset=utf-8")
	case "/style.css":
		path = "web/style.css"
		w.Header().Set("Content-Type", "text/css; charset=utf-8")
	case "/metrics":
		w.Header().Set("Content-Type", "application/json")
		s.Lock()
		history := append([]sample{}, s.history...)
		s.Unlock()
		_ = json.NewEncoder(w).Encode(history)
		return
	default:
		http.NotFound(w, r)
		return
	}
	b, err := files.ReadFile(path)
	if err != nil {
		http.Error(w, "Missing UI", 500)
		return
	}
	_, _ = w.Write(b)
}
func main() {
	fmt.Println("Oxygen Desk  |  Windows x64  |  Local dashboard")
	ln, err := net.Listen("tcp4", address)
	if err != nil {
		fmt.Println("Cannot open", address, ". If Oxygen Desk is running, use the existing window.")
		fmt.Println(err)
		if runtime.GOOS == "windows" {
			fmt.Println("Press Enter to exit.")
			fmt.Scanln()
		}
		return
	}
	fmt.Println("Open in your browser:", home)
	fmt.Println("Keep this window open. Press Ctrl+C to stop.")
	s := new(sampler)
	go s.run()
	server := &http.Server{Handler: s, ReadHeaderTimeout: 4 * time.Second, ReadTimeout: 5 * time.Second, WriteTimeout: 5 * time.Second, IdleTimeout: 30 * time.Second, MaxHeaderBytes: 16 << 10}
	if runtime.GOOS == "windows" {
		go func() {
			path := filepath.Join(os.Getenv("SystemRoot"), "explorer.exe")
			if filepath.IsAbs(path) {
				_ = exec.Command(path, home).Run()
			}
		}()
	}
	if err := server.Serve(ln); err != nil {
		fmt.Println(err)
	}
}
