# Google Workspace Automation for Everyday Work

Five small helpers that do boring Google chores for you. They work inside **Google Drive, Sheets, Docs, Slides, and Calendar**, the free tools most people already use for work and home.

Each helper is a short "recipe": a ready-made set of instructions you copy and paste into Google. You don't install anything, you don't need a server or an API key, and you don't pay for an add-on.

## The five helpers

| Helper | What it does for you | What it saves you from |
|---|---|---|
| [Sheets: Due-soon list](recipes/sheets-due-soon.gs) | Looks at your task list and makes a fresh tab with only the tasks that are overdue or due in the next 7 days. Finished tasks are left out. | Scrolling through a long task list to find what needs attention today. |
| [Drive: Folder inventory](recipes/drive-folder-inventory.gs) | Makes a neat list of every file in one Drive folder: name, link, type, and when it was last changed. | Opening a folder and clicking through files one by one to see what's there. |
| [Docs: Document from template](recipes/docs-from-template.gs) | Copies a project brief template and fills in the project name, owner, and date for you. | Retyping the same brief every time and accidentally editing the original template. |
| [Slides: Slides from template](recipes/slides-from-template.gs) | Copies a weekly update deck and fills in the team, week, biggest win, and next step. | Rebuilding the same weekly slides by hand. |
| [Calendar: Seven-day agenda](recipes/calendar-agenda.gs) | Writes your next seven days of calendar events into a private spreadsheet, in order. | Flipping through your calendar to prepare for the week. |

**Your originals stay safe.** The helpers add new tabs or make new copies. They never delete, move, or share your files, and they never edit your templates or calendar events.

## How to use this in 5 minutes (no coding needed)

Try the **due-soon list** first. It's the easiest one.

1. **Make a practice spreadsheet.** Go to [sheets.new](https://sheets.new) and name the first tab **Tasks** (double-click the tab name at the bottom to rename it).
2. **Add a few sample tasks.** Copy the lines below, click cell **A1**, and paste. If everything lands in one column, choose **Data → Split text to columns** and pick **Tab**.

   ~~~text
   Task	Owner	Due	Status
   Review the weekly report	Alex	=TODAY()-1	Open
   Send the meeting agenda	Sam	=TODAY()+1	In progress
   Archive last week’s notes	Jamie	=TODAY()-2	Done
   ~~~

3. **Open the script editor.** In the spreadsheet menu, click **Extensions → Apps Script**. A new tab opens with a code editor.
4. **Paste the recipe.** Delete anything already in the editor. Open [recipes/sheets-due-soon.gs](recipes/sheets-due-soon.gs) on GitHub, click the **Copy raw file** button (or select all and copy), then paste it into the editor. Click the **Save** icon.
5. **Run it.** At the top of the editor, pick **buildDueSoonList** from the function dropdown and click **Run**.
6. **Allow access the first time.** Google asks for permission because the script needs to read and write your spreadsheet. Choose your account. If Google shows "Google hasn't verified this app," that's normal for a script you added yourself: click **Advanced**, then **Go to (project name)**, and allow. Only do this for scripts you trust.
7. **See the result.** Go back to your spreadsheet. There's a new tab whose name starts with **Due soon**. It lists the overdue report and tomorrow's agenda, and skips the finished task.

That's it. To try the other helpers, repeat steps 3 to 6 with a different recipe file, and follow its short setup below.

## Setting up the other helpers

Each helper goes into its **own** Apps Script project, opened from a blank practice spreadsheet (**Extensions → Apps Script**). Paste only one recipe per project.

### Drive: list the files in a folder

1. Open the Drive folder you want to list. The address looks like `drive.google.com/drive/folders/ABC123...`. Copy the part after `/folders/` and before any `?`. That is the folder's ID.
2. In the recipe, replace `PASTE_FOLDER_ID_HERE` with that ID.
3. Run **buildDriveInventory**. A new tab lists up to 500 files directly inside that folder. It does not look inside subfolders. If the folder has more than 500 files, a note on cell A1 tells you the list was cut short.

### Docs: make a project brief from a template

1. Create a Google Doc using the outline in [examples/project-brief.txt](examples/project-brief.txt). Keep the placeholders **{{PROJECT}}**, **{{OWNER}}**, and **{{DATE}}** exactly as written, each typed in one go (don't bold just part of one).
2. Copy the Doc's ID from its address: the long code after `/document/d/` and before the next `/`. Copy the ID of the Drive folder where new briefs should be saved.
3. In the recipe, fill in `DOC_TEMPLATE_ID`, `DOC_OUTPUT_FOLDER_ID`, and the values next to PROJECT, OWNER, and DATE.
4. Run **previewDocumentTemplate** first. It only checks the template and changes nothing. Then run **createProjectBrief**. The new brief's link appears in the **Execution log** at the bottom of the editor. Each run makes a new file; your template is untouched.

### Slides: make a weekly update deck from a template

1. Create a Google Slides deck using [examples/weekly-update.txt](examples/weekly-update.txt). Put the placeholders in normal text boxes on the slides (not in speaker notes, slide layouts, or pictures).
2. Copy the deck's ID (after `/presentation/d/`) and the ID of the folder for new decks.
3. Fill in `SLIDE_TEMPLATE_ID`, `SLIDE_OUTPUT_FOLDER_ID`, and the four values.
4. Run **previewSlidesTemplate** to check, then **createWeeklyDeck**. Keep your replacement text short so it fits the slide design.

### Calendar: your next seven days in a spreadsheet

1. Paste the recipe into the Apps Script editor of a **private** practice spreadsheet.
2. Run **buildCalendarAgenda**. A new tab lists the events on your main calendar for the next seven days, with start, end, and title.
3. It does not copy guests, descriptions, or locations, and it does not change your calendar. If your calendar has private event titles, don't run this in a spreadsheet other people can open.

## Use it safely

- **Practice first.** Try each helper with sample data before using real work files.
- **Keep sensitive things private.** Use a private spreadsheet and a private output folder. The scripts never change sharing, but files saved into a shared folder can be seen by the people that folder is shared with.
- **Nothing runs on its own.** You start each helper by clicking **Run**. If you later want a report on a schedule, you can add a timer in the Apps Script **Triggers** panel after testing. Each run makes a new dated report tab, so delete old ones when you no longer need them.
- **Don't publish private details.** Never upload your organization's data, real file IDs, or passwords to GitHub. The examples here use made-up names only.
- **If something fails,** open **Executions** in the Apps Script menu on the left to read the error. Common causes: a placeholder ID that wasn't replaced, a tab not named **Tasks**, due dates stored as text instead of real dates, or a placeholder missing from a template.

---

<details>
<summary><strong>For developers</strong></summary>

### Repository structure

~~~text
recipes/                  Five Google Apps Script recipes (one per file)
  calendar-agenda.gs
  docs-from-template.gs
  drive-folder-inventory.gs
  sheets-due-soon.gs
  slides-from-template.gs
examples/                 Sample template outlines for the Docs and Slides recipes
tests/recipes.test.cjs    Local tests using mocked Google services
.github/workflows/test.yml  CI: runs the tests on every push and pull request
~~~

### Notes

- Recipes are meant for spreadsheet-bound Apps Script projects. Report tabs are timestamped, so repeated runs don't overwrite earlier reports.
- The Drive recipe uses DriveApp and lists direct children of one My Drive folder. Shared drives and resource-key links may need a different implementation.
- The Docs recipe works on the body of the first document tab and preserves text styling when replacing placeholders.
- Text that starts with `=`, `+`, `-`, or `@` is stored as plain text so it can't run as a spreadsheet formula.
- The local tests mock Google services; they are not a live run on a Google account. Access policies, quotas, locale, and template layout can affect live runs.

### Run the tests

Node.js 22 or later, no dependencies to install:

~~~sh
node --test tests/*.test.cjs
~~~

### References

[Bound scripts](https://developers.google.com/apps-script/guides/bound) · [Apps Script authorization](https://developers.google.com/apps-script/guides/services/authorization) · [Installable triggers](https://developers.google.com/apps-script/guides/triggers/installable) · [Quotas](https://developers.google.com/apps-script/guides/services/quotas)

</details>
