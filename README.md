![Group Tabs Logo green](https://images2.imgbox.com/30/46/vY0uentL_o.png)

## About 📖

GroupTabs is a powerful Chrome extension that allows you to organize your open tabs into groups, helping you keep your browsing sessions more structured and efficient. With GroupTabs, you can create, manage, search, and manipulate tab groups easily, enhancing your productivity and overall browsing experience.

## Features 🚀

- Create a group from the current tab, or from several highlighted tabs at once 🆕
- Add a tab to an existing group ➕
- Pull a single tab out of its group ❌
- Ungroup a whole group at once 🔓
- Rename groups 📝
- Search / switch between groups 🔎
- Move a group to another window or next to another group ↔️
- Save and restore group snapshots 💾
- Collapse groups individually or all at once 👁️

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

- For live groups (`group`, `toggle`, `kill`, `search`, `move-tab`), the picker lists your existing tab groups.
- `move-window` lists your other windows plus a "New window" entry.

Press the number, then Space or Enter to confirm. You can also skip the picker by typing the name (or number) directly.

A few behaviors worth knowing:

- `group` works on the **highlighted** tabs. Select multiple tabs in the tab strip (Cmd/Ctrl-click for individual tabs, Shift-click for a range) before opening the popup; all of them are grouped. A single selection groups just that tab. The group does not jump to the front—it stays where the tabs already are.
- `search` matches group titles as a case-insensitive substring, not as an exact name.
- `save` / `restore` use the literal group name as the storage key, so the name you pass to `restore` must match the one you `save`d under.
- The highlighted tabs must all be in the same window (Chrome's multi-select is per-window). The target group is looked up by title across all windows, so grouping into a group that lives in another window is allowed.

Commands are grouped by what they do below.

### Create & modify groups

- `group` / `g` — Add the highlighted tab(s) to a new or existing group `<group-name>` (creates the group if it does not exist). With several tabs selected (Cmd/Ctrl-click or Shift-click) all of them are grouped together; otherwise just the current tab. The group keeps its current position. No argument → picker.
- `ungroup` / `ug` — Remove the current tab from its group (the tab stays open).
- `ungroup-all` / `uga` — Ungroup every tab of the current tab's group, leaving the tabs open. Errors if the current tab is not in a group.
- `rename` / `rn` — Rename the current tab's group to `<new-name>`. Errors if the current tab is not in a group.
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
- `toggle-all` / `ta` — Toggle every tab group at once: if any group is expanded, collapse all of them; if all are collapsed, expand all of them.

> `ungroup`, `ungroup-all`, and `toggle-all` take no argument. Every other command takes a group name (or a number from the picker).

## Examples 💡

- Add the current tab to a group: `group work` (or `g work`).
- Group several tabs at once: Cmd/Ctrl-click (or Shift-click) the tabs, then run `g work`.
- Add the current tab, picking from the list: `group` → press the number of the group.
- Rename the current group: `rename reading`.
- Ungroup the current tab from its group: `ug`.
- Ungroup the entire current group: `uga`.
- Jump to a group across windows: `sr reading` — or `sr` and pick from the list.
- Move the current group after another group in this window: `mvt`, then pick the target.
- Move the current group to another window: `mvw`, then pick the window.

## License 📜

GroupTabs is licensed under the MIT License. See the LICENSE file for details.
