![Group Tabs Logo green](https://images2.imgbox.com/30/46/vY0uentL_o.png)

## About 📖

GroupTabs is a powerful Chrome extension that allows you to organize your open tabs into groups, helping you keep your browsing sessions more structured and efficient. With GroupTabs, you can create, manage, search, and manipulate tab groups easily, enhancing your productivity and overall browsing experience.

## Features 🚀

- Create new tab groups 🆕
- Add tabs to existing groups ➕
- Remove tabs from groups ❌
- Rename groups 📝
- Ungroup a whole group at once 🔓
- Search / switch between groups 🔎
- Move a group to another window or next to another group ↔️
- Open new tabs inside a group, with an interactive picker 🪟
- Save and restore group snapshots 💾
- Collapse / toggle group visibility 👁️

## Installation 💻

To install GroupTabs, follow these steps:

1. Download the source code from the GitHub repository.
2. Open Chrome and go to the Extensions page (chrome://extensions/).
3. Enable Developer Mode by toggling the switch in the top right corner.
4. Click the "Load unpacked" button and select the folder containing the source code.
5. The GroupTabs icon should now appear in your Chrome toolbar.

## Usage 🔧

Once you have installed the GroupTabs extension, open the popup, type a command followed by its arguments, and press Space or Enter to run it.

Many commands accept a group name. When a command that takes a group name is run **with no argument**, it shows a numbered picker instead:

- For live groups (`group`, `toggle`, `kill`, `search`, `new-tab`, `move-tab`), the picker lists your existing tab groups. `new-tab` adds a final "current group" entry when the active tab is in a group.
- `move-window` lists your other windows plus a "New window" entry.

Press the number, then Space or Enter to confirm. You can also skip the picker by typing the name (or number) directly.

Commands are grouped by what they do below.

### Create & modify groups

- `group` / `g` — Add the highlighted tab(s) to a new or existing group `<group-name>` (creates the group if it does not exist). If you have several tabs selected (Cmd/Ctrl-click or Shift-click), all of them are grouped together; with a single tab, just the current tab. No argument → picker.
- `ungroup` / `ug` — Remove the current tab from its group (the tab stays open).
- `ungroup-all` / `uga` — Ungroup every tab of the current tab's group, leaving the tabs open. Errors if the current tab is not in a group.
- `rename` / `rn` — Rename the current tab's group to `<new-name>`. Errors if the current tab is not in a group.
- `new-tab` / `nt` — Open a new tab inside a group. No argument → picker (existing groups + "current group"). With `<group-name>` → use (or create) that group.
- `kill` / `k` — Close every tab in the group `<group-name>` and remove the group. No argument → picker.

### Search & navigate

- `search` / `sr` — Switch to a group. No argument → picker of all groups. With `<group-name>` → first group whose title contains that substring (case-insensitive). The group's active tab is focused and its window is brought to front.

### Move & merge groups

- `move-tab` / `mvt` — Move the current group next to another group in the same window. No argument → picker of the other groups in the current window. The source group is placed immediately after the target group's last tab.
- `move-window` / `mvw` — Move the current group to another window. No argument → picker of your other windows plus "New window".

### Snapshots

- `save` / `sv` — Save the tabs of the group `<group-name>` to local storage under that name.
- `restore` / `rs` / `rt` — Restore a previously saved group under `<group-name>`.

### Display

- `toggle` / `t` — Toggle collapse of the group `<group-name>`. No argument → picker.
- `collapse-all` / `c` — Collapse every tab group.

> `ungroup`, `ungroup-all`, and `collapse-all` take no argument. Every other command takes a group name (or a number from the picker).

## Examples 💡

- Add the current tab to a group: `group work` (or `g work`).
- Add the current tab, picking from the list: `group` → press the number of the group.
- Rename the current group: `rename reading`.
- Ungroup the current tab from its group: `ug`.
- Ungroup the entire current group: `uga`.
- Jump to a group across windows: `sr reading` — or `sr` and pick from the list.
- Open a tab in the current group: `nt`, then pick "current group".
- Move the current group after another group in this window: `mvt`, then pick the target.
- Move the current group to another window: `mvw`, then pick the window.

## License 📜

GroupTabs is licensed under the MIT License. See the LICENSE file for details.
