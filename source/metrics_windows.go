//go:build windows

package main

import (
	"context"
	"encoding/csv"
	"math"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"strings"
	"syscall"
	"time"
	"unsafe"
)

var (
	kernel32              = syscall.NewLazyDLL("kernel32.dll")
	systemTimes           = kernel32.NewProc("GetSystemTimes")
	memoryStatus          = kernel32.NewProc("GlobalMemoryStatusEx")
	systemDirectory       = kernel32.NewProc("GetSystemDirectoryW")
	priorTotal, priorIdle uint64 // readMetrics is called by one sampler goroutine.
)

// Win32 MEMORYSTATUSEX. Physical memory counters are in bytes.
type memoryInfo struct {
	Size, Load                                 uint32
	Physical, Available                        uint64
	PageFile, AvailablePageFile                uint64
	Virtual, AvailableVirtual, ExtendedVirtual uint64
}

func readMetrics() Metrics {
	m := Metrics{}
	var idle, kernel, user uint64
	ok, _, _ := systemTimes.Call(
		uintptr(unsafe.Pointer(&idle)),
		uintptr(unsafe.Pointer(&kernel)),
		uintptr(unsafe.Pointer(&user)),
	)
	if ok != 0 {
		// GetSystemTimes includes idle time in the kernel counter.
		total := kernel + user
		if priorTotal > 0 && total > priorTotal && idle >= priorIdle && idle-priorIdle <= total-priorTotal {
			pct := 100 * (1 - float64(idle-priorIdle)/float64(total-priorTotal))
			m.CPU = &pct
		}
		priorTotal, priorIdle = total, idle
	}
	var info memoryInfo
	info.Size = uint32(unsafe.Sizeof(info))
	ok, _, _ = memoryStatus.Call(uintptr(unsafe.Pointer(&info)))
	if ok != 0 && info.Physical > 0 && info.Available <= info.Physical {
		m.TotalGB = float64(info.Physical) / (1 << 30)
		m.UsedGB = float64(info.Physical-info.Available) / (1 << 30)
		pct := 100 * m.UsedGB / m.TotalGB
		m.RAM = &pct
	}
	m.GPU, m.GPUName = nvidiaUsage()
	return m
}

// Only query the first NVIDIA GPU. Never resolve an executable via the user's
// working directory or PATH. Missing driver / tool / sample means unavailable.
func nvidiaUsage() (*float64, string) {
	var dir [syscall.MAX_PATH + 1]uint16
	n, _, _ := systemDirectory.Call(uintptr(unsafe.Pointer(&dir[0])), uintptr(len(dir)))
	if n == 0 || n >= uintptr(len(dir)) {
		return nil, ""
	}
	system := syscall.UTF16ToString(dir[:n])
	if !filepath.IsAbs(system) {
		return nil, ""
	}
	tool := filepath.Join(system, "nvidia-smi.exe")
	if fi, err := os.Stat(tool); err != nil || !fi.Mode().IsRegular() {
		return nil, ""
	}
	ctx, cancel := context.WithTimeout(context.Background(), 1800*time.Millisecond)
	defer cancel()
	cmd := exec.CommandContext(ctx, tool, "--id=0", "--query-gpu=name,utilization.gpu", "--format=csv,noheader,nounits")
	cmd.Dir = system
	const createNoWindow = 0x08000000
	cmd.SysProcAttr = &syscall.SysProcAttr{HideWindow: true, CreationFlags: createNoWindow}
	data, err := cmd.Output()
	if err != nil {
		return nil, ""
	}
	row, err := csv.NewReader(strings.NewReader(string(data))).Read()
	if err != nil || len(row) != 2 {
		return nil, ""
	}
	name := strings.TrimSpace(row[0])
	pct, err := strconv.ParseFloat(strings.TrimSpace(row[1]), 64)
	if err != nil || math.IsNaN(pct) || pct < 0 || pct > 100 {
		return nil, name
	}
	return &pct, name
}
