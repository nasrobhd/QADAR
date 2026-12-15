# ADR 001 — preserve the offline application and test consent first

Status: accepted, 2026-12-14. Base: 2431b3aab1330c15aeaeb863b51bdd72a6f670dc.

Keep the existing browser JavaScript detector and SATR2 format. No native rewrite,
database, remote inference, gateway, automatic forwarding or new authentication.
Use runtime-validated contracts at IPC and policy boundaries; defer TypeScript until
a locked build toolchain can be justified. No document leaves the local runtime.
The pitch and legacy benchmark remain available.

Before feature work, exercise the actual Electron main module with a fake Electron
API, clipboard, window and timers. Require a successful review of the current
proposal before replacement. Electron clipboard APIs are synchronous: do not add
an asynchronous yield between reading the current clipboard and writing approval.
This removes a JavaScript scheduling race, not the OS-level check/write race. A
polling clipboard aid cannot guarantee atomic compare-and-swap or prevent pastes.

Keep a cancellable extension dialog while file parsing is in progress. Every new
selection/cancellation invalidates older work. No native clipboard automation or
real-site upload tests on this machine. Browser mocks use synthetic DOM events.

No unsigned runtimes are installed. Existing signed VS Code's bundled Node may run
local scripts with ELECTRON_RUN_AS_NODE=1; it is test tooling, not the Guard runtime.
Native Electron 45.7.0 and live-site coverage remain separate release gates.
