# Oxygen Desk

**A local project journal for developers who use multiple AI tools.** Track what changed, what it cost, and what still needs review.

[简体中文](README.zh-CN.md) · [Windows x64 download](https://github.com/Uname58/oxygen-desk/releases/download/v1.1.0/OxygenDesk-1.1-Windows-x64.zip) · [Release notes](https://github.com/Uname58/oxygen-desk/releases/tag/v1.1.0) · [Developer guide (中文)](HANDOFF.md)

![Oxygen Desk overview with sample game development records](docs/overview.png)

*The interface is in Simplified Chinese. Screenshots show fictional project records.*

## Try it in a minute

1. Download and extract the Windows ZIP. Run `OxygenDesk.exe` on Windows 10 or 11 x64. The executable is unsigned. You can also build from source below.
2. Keep the console open. If the browser doesn't open automatically, visit [127.0.0.1:17861](http://127.0.0.1:17861/).
3. Choose a workspace in the upper left. Select **新增记录** to log a change, choose a tool profile, and enter tokens or cost if you have them.
4. In **报告与审核**, select **生成摘要**. Pick a profile and a date to draft a daily or seven-day report. Edit it before saving.

Press Ctrl+C in the console to stop. No API key, hosted account or separate database is required.

## What you can track

| Question | Where to look |
| --- | --- |
| What did I work on? | Search log titles and text, filter by tool and month, or import UTF-8 TXT, LOG and Markdown files up to 200 KB each. |
| How much did this project cost? | Compare monthly token totals and spending in HKD by tool. Reports do not double-count usage. |
| Which reports have I reviewed? | Mark a report pending, approved or in need of changes. Editing its content resets the review. |
| How busy is my computer? | View a rolling minute of CPU, memory and optional NVIDIA GPU readings from the local service. |

![Monthly token totals and cost breakdown using sample entries](docs/costs.png)

You enter usage, cost and tool status manually. The app does not connect to AI providers, route messages between agents, run tasks or place trades. Daily and weekly summaries use the saved entries and require no model calls.

## Keep project data local

The Go process serves embedded assets and machine metrics on IPv4 loopback. Records live in **IndexedDB in your current browser profile**. Workspaces organize records within that profile and share its access permissions.

Before changing computers, switching browsers or clearing site data, export JSON from **数据与备份** in each workspace. Restoring replaces the current workspace's records. Backups are plaintext. Keep them out of Git.

For a quick preview, open `source/web/index.html` directly. File mode has separate browser storage and no machine readings.

## Build from source

Use Go 1.23 or newer. The release was built with Go 1.26.12. The frontend uses plain JavaScript, CSS and HTML.

```sh
cd source
go test ./...
go vet ./...
go run .
```

To build the executable on Windows x64, run this command from `source`.

```powershell
go build -buildvcs=false -trimpath -ldflags="-s -w" -o ..\OxygenDesk.exe .
```

The web assets are embedded at build time. Rebuild after changing them. See the [handoff](HANDOFF.md) for storage formats, platform-specific sampling and regression checks.

## Feedback

If you try it on Windows, [open an issue](https://github.com/Uname58/oxygen-desk/issues) with your OS version, browser, steps and expected behavior. Remove personal information from screenshots. Please keep workspace exports and API keys private.

