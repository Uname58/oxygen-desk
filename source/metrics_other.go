//go:build !windows

package main

import (
	"fmt"
	"os"
	"strings"
)

// The Linux preview reads host counters from procfs when available.
// Unsupported platforms return null, never simulated samples.
var priorTotal, priorIdle uint64

func readMetrics() Metrics {
	m := Metrics{}
	if b, err := os.ReadFile("/proc/stat"); err == nil {
		var user, nice, kernel, idle, wait, irq, softirq, steal uint64
		line, _, _ := strings.Cut(string(b), "\n")
		if _, err := fmt.Sscanf(line, "cpu %d %d %d %d %d %d %d %d", &user, &nice, &kernel, &idle, &wait, &irq, &softirq, &steal); err == nil {
			idle += wait
			total := user + nice + kernel + idle + irq + softirq + steal
			if priorTotal > 0 && total > priorTotal && idle >= priorIdle && idle-priorIdle <= total-priorTotal {
				pct := 100 * (1 - float64(idle-priorIdle)/float64(total-priorTotal))
				m.CPU = &pct
			}
			priorTotal, priorIdle = total, idle
		}
	}
	if b, err := os.ReadFile("/proc/meminfo"); err == nil {
		var total, available float64
		var found bool
		for _, s := range strings.Split(string(b), "\n") {
			if strings.HasPrefix(s, "MemTotal:") {
				fmt.Sscanf(s, "MemTotal: %f kB", &total)
			}
			if strings.HasPrefix(s, "MemAvailable:") {
				_, err := fmt.Sscanf(s, "MemAvailable: %f kB", &available)
				found = err == nil
			}
		}
		if found && total > 0 && available >= 0 && available <= total {
			m.TotalGB = total / (1 << 20)
			m.UsedGB = (total - available) / (1 << 20)
			pct := 100 * m.UsedGB / m.TotalGB
			m.RAM = &pct
		}
	}
	return m
}
