---
layout: ../../layouts/PostLayout.astro
title: "Debugging Melee after the matching decompilation"
description: "Pause Melee in its frame loop and inspect the game's local variables in VS Code or Neovim with our Dolphin fork."
published: "2026-09-12T11:00:00-04:00"
updated: "2026-12-22T20:18:00-06:00"
number: "002"
readingTime: "7 minutes"
---

After years of work, the [`doldecomp/melee`](https://github.com/doldecomp/melee) community has completed a matching decompilation of *Super Smash Bros. Melee*. We built [revision `cf1955f`](https://github.com/doldecomp/melee/tree/cf1955f4cc84b60289d83509cea5031749318946) with the default settings and compared `main.dol` with the executable on our US 1.02 disc. They matched byte for byte.

We used that work and the wonderful [libmelee](https://github.com/vladfi1/libmelee) to help create a high-level API for [Super Slop Bots](/posts/introducing-super-slop-bots/). We owe [everyone who contributed](https://github.com/doldecomp/melee/graphs/contributors) a big thank you. Our contribution back is a debugger for the work that comes after the match.

So what's left to figure out if the code already matches?

Take a look at [the game's scene loop](https://github.com/doldecomp/melee/blob/cf1955f4cc84b60289d83509cea5031749318946/src/melee/gm/gmscene.c#L271-L356). There's a function called `gm_801A4D34` with a local variable called `temp_r25`. Those names are good enough for the compiler, but we'd like to know what the code does.

I've seen Melee decompilation contributor Mark McCaskey call this kind of work "Sudoku style" reverse engineering. You start with what you know and use it to fill in the blanks.

For instance, `temp_r25 = &gm_80479D58;` tells us exactly where `temp_r25` points. So when the function sets `gm_80479D58.unk_0` to zero, that's the same field it later increments with `temp_r25->unk_0++`. Follow `unk_8` and you'll see the same pattern. We've got [two unsigned 32-bit counters](https://github.com/doldecomp/melee/blob/cf1955f4cc84b60289d83509cea5031749318946/src/melee/gm/types.h#L854-L860). What would make one tick without the other?

Look just below `HSD_GObj_RunProcs();`. Each counter stops incrementing at `0xFFFFFFFE` (the `-2` in the comparisons, converted to an unsigned 32-bit value). Below that limit, `unk_0` ticks up on every pass through this part of the loop. `unk_8` has two extra conditions: `gm_80479D58.unk_10.unk_38_0` must be set and `lb_80019A30(0)` must return true.

What does `lb_80019A30(0)` tell us? [It returns `lb_804329F0.x0[0].x10`](https://github.com/doldecomp/melee/blob/cf1955f4cc84b60289d83509cea5031749318946/src/melee/lb/lb_0195.c#L134-L158), which clears that right up.

We can keep following those names, or we can watch the counters while the game runs. With our Dolphin fork, we can stop *Melee* on that call to `HSD_GObj_RunProcs()` and step through both updates in our editor.

## Debugging with dolphins and ELFs

To debug a game from 2001 like it's 2026, you need three things:

1. **A debug ELF.** This is a build of Melee with DWARF debugging information. It tells Dolphin how to connect machine instructions to source lines and where to find variables.
2. **A DAP server.** Mainline Dolphin can already load a symbol map. In [our fork](https://github.com/LiveMindIO/dolphin-dap), we added support for reading the ELF's debug information and talking to Dolphin's PowerPC debugger over the Debug Adapter Protocol (DAP).
3. **A DAP client.** Install our [VS Code extension](https://github.com/LiveMindIO/dolphin-dap-vscode#installation) or [Neovim plugin](https://github.com/LiveMindIO/dolphin-dap-nvim#installation) separately. When you set a breakpoint on a line of C, the client asks Dolphin to stop when the emulated CPU reaches that code.

## Build a debuggable Melee ELF

Build [our Dolphin fork](https://github.com/LiveMindIO/dolphin-dap/blob/master/Tools/dap/README.md) for either editor. The examples below use the NoGUI build, which can still open a game window.

Install the [Melee build dependencies](https://github.com/doldecomp/melee#dependencies) and [clone the repository](https://github.com/doldecomp/melee#building). You'll need your own US 1.02 copy of Melee. In Dolphin's graphical interface, open **Properties → Filesystem** for the ISO. Right-click **Disc - GALE01**, choose **Extract System Data** and select `orig/GALE01` in the Melee checkout. Check that `orig/GALE01/sys/main.dol` is there.

Instead of the normal build, run this from the Melee checkout root (use `python` if that's your Python command on Windows):

```sh
python3 configure.py --debug
ninja
```

`--debug` adds symbols and disables most optimizations. Some files still need optimization for compatibility. The result, `build/GALE01/main.elf`, can differ from the retail executable. That's why both configurations below tell Dolphin to boot the ISO and replace its executable with the ELF. The game still loads its files from the disc image.

## A breakpoint in the frame loop

Open `src/melee/gm/gmscene.c` in your editor. Find `HSD_GObj_RunProcs();` in `gm_801A4D34`. That's line 347 in `cf1955f`. Use the statement if the line numbers have shifted in your checkout. We hit this breakpoint without pressing a button or getting into a match.

When Dolphin stops there, look for `gm_801A4D34` at the top of the call stack. The inner loop starts at `i = 0` and runs while `i < pad_queue_count`. On our first stop, `i` was 0 and `pad_queue_count` was 1.

Expand `temp_r25` in the locals. Step over `HSD_GObj_RunProcs();`, then keep stepping until you reach `HSD_PerfSetCPUTime();`. Here's what we saw on the first pass in a headless Linux run:

- **Line 347**, before the call: both counters were 0.
- **Line 351**, before the extra checks: `unk_0` was 1 and `unk_8` was still 0.
- **Line 356**, after both updates: both counters were 1.

If we'd stopped at line 351, we might have thought `unk_8` skipped a tick. It just hadn't had its turn yet. To catch a skipped tick, compare each counter before the call and **after both checks**.

Does that make them frame counters? The [inner loop can run several times before the game draws](https://github.com/doldecomp/melee/blob/cf1955f4cc84b60289d83509cea5031749318946/src/melee/gm/gmscene.c#L302-L378). We can't equate one tick with one frame on screen.

## Launch from VS Code on Linux or Windows

Open the Melee checkout as a trusted workspace in VS Code. With extension version 0.3.0 or newer, add this `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Debug Melee",
      "type": "dolphin",
      "request": "launch",
      "dolphin": "/path/to/dolphin-emu-nogui",
      "program": "/path/to/melee.iso",
      "elfFile": "${workspaceFolder}/build/GALE01/main.elf",
      "replaceDiscExecutable": true,
      "sourcePaths": ["${workspaceFolder}/src", "${workspaceFolder}/libs/dolphin/src"],
      "stopOnEntry": true
    }
  ]
}
```

Replace the Dolphin and ISO paths. The Linux example uses X11. For no window, add `"platform": "headless"`. On Windows use `DolphinNoGUI.exe` for `dolphin` and add `"platform": "win32"`.

1. Click beside `HSD_GObj_RunProcs();` to set your breakpoint. Start **Debug Melee** in **Run and Debug**.
2. Click **Continue** at the startup stop. It's normal to see disassembly here.
3. At the breakpoint, check **Call Stack** and **Variables → Locals**. Use **Step Over** until you reach `HSD_PerfSetCPUTime();`. Click **Continue** to catch the next pass.
4. Click the breakpoint again to remove it before trying to play. Click **Stop** to end the session.

If the launch fails, check **Output → Dolphin DAP** and the [extension configuration](https://github.com/LiveMindIO/dolphin-dap-vscode#configuration). If the breakpoint stays unverified, check that `sourcePaths` points to the checkout you built with `--debug`.

Both editor plugins enable core debugging automatically with `Dolphin.Interface.DebugModeEnabled=True`. Managed launches use TCP; manual attachment requires you to start Dolphin with core debugging enabled and a matching port or socket. A DAP endpoint alone does not enable breakpoint checks.

To build before launching, add `preLaunchTask` referencing your workspace's build task. The [build-task guide](https://github.com/LiveMindIO/dolphin-dap-vscode#build-before-launching) shows how to configure it.

## A working Neovim setup

If you already use Neovim, [`dolphin-dap-nvim`](https://github.com/LiveMindIO/dolphin-dap-nvim) connects `nvim-dap` to Dolphin and can launch the project from `.dolphin-dap.lua`. It follows the normal `nvim-dap` commands and keeps interface plugins optional.

Here's a different stop in Neovim, on the Event Match screen. The top frame is `mnEvent_CountUnlocked`. Look farther down the call stack and you'll see `HSD_GObj_RunProcs` and our old friend `gm_801A4D34`. The locals belong to the top frame.

<img
  class="article-image"
  src="/melee-debugger-working-setup.png"
  alt="Melee paused at a source breakpoint in Neovim, with the call stack, PowerPC registers, local variables, and global state beside the Event Match screen"
  width="3072"
  height="1833"
  loading="lazy"
/>

Create `.dolphin-dap.lua` in the Melee checkout using the current plugin configuration. Replace the machine-specific paths with your own:

```lua
return {
  dolphin = "/path/to/dolphin-dap/build/Binaries/dolphin-emu-nogui",
  program = "/path/to/melee.iso",
  elf_file = "/path/to/melee/build/GALE01/main.elf",
  replace_disc_executable = true,
  cwd = "/path/to/melee",
  source_paths = {
    "/path/to/melee/src",
    "/path/to/melee/libs/dolphin/src",
  },
  enable_cheats = false,
  port = 5678,
}
```

On Windows, set `dolphin` to `DolphinNoGUI.exe` and add `platform = "win32"`. For Qt, set `dolphin_gui` to the separate `dolphin-emu` binary on Linux or `Dolphin.exe` on Windows. Check your source paths: older Melee revisions may use `extern/dolphin/src` instead of `libs/dolphin/src`. See the [plugin configuration](https://github.com/LiveMindIO/dolphin-dap-nvim#configuration) for manual attachment.

1. In `gmscene.c`, put the cursor on `HSD_GObj_RunProcs();` and run `:DapToggleBreakpoint`.
2. Run `:DapContinue` and select **Dolphin launch nogui (video, …)** for a game window or **Dolphin launch headless** for no window.
3. If Dolphin stops at startup, run `:DapContinue` again. If you use `nvim-dap-ui`, look in **Stacks** and **Scopes → Locals** at the breakpoint.
4. Repeat `:DapStepOver` until you reach `HSD_PerfSetCPUTime();`, then run `:DapContinue` to hit the breakpoint again. Remove it with `:DapToggleBreakpoint` and end the session with `:DapDisconnect`.

## Does this function only run when a fighter lands?

Suppose you're trying to name a function in the fighter code. You set a breakpoint, jump, land and hit it. Before you put "landing" in the name, try standing still. Does it fire then too?

Our separate [`dolphin-dap-mcp` server](https://github.com/LiveMindIO/dolphin-dap-mcp) lets an AI agent repeat debugger operations for you. Ask it to record the call stack and locals at each stop. Check the raw output against the source and reproduce the stops yourself. Make sure you're looking at the same fighter both times. If the function also runs while that fighter stands still, it can't be exclusive to landing. If it doesn't, you still haven't proved what it does.

For that experiment, stick to reading state. You can inspect PowerPC registers, watch a memory address or step through the disassembly. Freezing values, writing memory, injecting PowerPC code and installing detours can all change the behavior you're trying to observe. See the [DAP request reference](https://github.com/LiveMindIO/dolphin-dap/blob/master/Tools/dap/capabilities.md) for details.

## Help identify the unknowns

You can help even if you don't write C. Try the same jump with another fighter. Record which breakpoints you hit and what changed.

Before renaming code or changing a structure, search the source to see what is already known. Bring questions and uncertain findings to the `#smash-bros-melee` channel in the [GameCube/Wii Decompilation Discord](https://discord.gg/hKx3FJJgrV), where contributors coordinate this kind of investigation. When the evidence is ready for a code contribution, follow the project's [contributing guidelines](https://github.com/doldecomp/melee/blob/master/.github/CONTRIBUTING.md). Include the source location, build revision, breakpoint or address, exact steps, observations, and anything that remains uncertain so another contributor can reproduce your work.
