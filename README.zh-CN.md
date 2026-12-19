# Oxygen Desk

**把不同 AI 工具的工作记录、Token 用量和费用按项目整理到本机。** 周末要复盘时，选一个档案和结束日期，就能从日志生成最近 7 天的报告草稿。

[English](README.md) · [下载 Windows x64 版](https://github.com/Uname58/oxygen-desk/releases/download/v1.1.0/OxygenDesk-1.1-Windows-x64.zip) · [发布说明](https://github.com/Uname58/oxygen-desk/releases/tag/v1.1.0) · [开发交接](HANDOFF.md)

![游戏开发工作区示例](docs/overview.png)

*截图中的项目记录均为演示数据。*

## 快速体验

1. 在 Windows 10 或 11 x64 上解压发行包，双击 `OxygenDesk.exe`。程序未签名，也可以用下方命令从源码构建。
2. 保持控制台开启。没有自动打开浏览器时，访问 [127.0.0.1:17861](http://127.0.0.1:17861/)。
3. 在左上角选择工作区，点击 **新增记录**，选择工具档案，填写本次变更，按需录入 Token 数和港币费用。
4. 在 **报告与审核** 中选择 **生成摘要**，选定档案、周期和结束日期，预览并编辑后保存。

在控制台按 Ctrl+C 停止。无需 API 密钥、云服务器或单独安装数据库。

## 功能

| 页面 | 可以做什么 |
| --- | --- |
| 工作概览 | 查看最近一分钟的 CPU、内存和可用的 NVIDIA 显卡负载，以及近期记录 |
| 日志中心 | 按月份和档案筛选，搜索标题与正文，导入单个不超过 200 KB 的 UTF-8 TXT、LOG 或 MD 文件 |
| 费用统计 | 按工具查看月度 Token 和港币费用，生成的报告不会重复计费 |
| 报告与审核 | 生成日报和周报草稿，登记审核意见。修改报告后重新进入待审核状态 |

![按档案汇总的费用统计示例](docs/costs.png)

工作区内置通用、游戏开发、量化交易和工程开发模板，也能按项目自定义。用量、费用、工具状态由你手动记录。程序不读取厂商账单，不接入或调度 Agent，不执行交易。生成摘要不消耗模型 Token。

## 备份与迁移

Go 本机服务提供页面和硬件读数。项目资料保存在**当前浏览器配置的 IndexedDB** 中。工作区用于分类，不提供账户权限隔离。

更换电脑、浏览器或清理站点数据前，请在每个工作区分别进入 **数据与备份** 导出 JSON。恢复操作会替换当前工作区的档案与记录。备份为明文，请勿上传到 GitHub。

也可直接打开 `source/web/index.html` 体验离线模式。它使用独立存储，不提供硬件监控。

## 从源码运行

使用 Go 1.23 及以上版本，发行包构建环境为 Go 1.26.12。前端使用原生 JavaScript、CSS 和 HTML。

```sh
cd source
go test ./...
go vet ./...
go run .
```

在 Windows x64 的 `source` 目录中构建可执行文件。

```powershell
go build -buildvcs=false -trimpath -ldflags="-s -w" -o ..\OxygenDesk.exe .
```

页面在编译时嵌入程序，修改前端后需要重新构建。数据结构、硬件采样和回归用例详见[开发交接](HANDOFF.md)。

## 反馈

欢迎在 [Issues](https://github.com/Uname58/oxygen-desk/issues) 提交系统版本、浏览器、复现步骤及预期结果。请先遮盖截图中的个人信息，不要提交日志原件、工作区备份或 API 密钥。

