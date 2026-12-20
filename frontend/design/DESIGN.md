# Game Tracker UI design

A personal game tracker with statistics: minimal, modern and grounded.

## How to use this folder

The design is built. Follow this file when changing a screen or adding one, and update it when the look changes.

- `library.html` and `stats.html` are the original mockups. Open them in a browser. All styles are inline, so exact values can be read from the markup.
- `library.png` and `stats.png` show the same pages at 1360px wide.
- The app has things the mockups don't: the account menu, the grid's limit on cover size, the series views, and the page for filling in hours and platforms. For those, this file wins. Otherwise the mockups win on appearance.

In the code, the colours are in `src/theme.ts`, and the heading and focus styles in `src/global.css`. Use those instead of repeating values. Do not port the `{{placeholder}}` templating or the preview script at the bottom of each HTML file.

**Not real:** hours, dates, platforms and genres in the mockups are sample data, and the covers are drawn stand-ins. Use the app's real data and real box art.

## Main idea

Cover art is loud and multicoloured, so covers always sit on the dark gunmetal area. Controls sit on cream. Green, honey and cinnamon are small accents only. Never put covers on green cards, and never use the accents as large backgrounds.

## Colours

| Token | Value | Use |
|---|---|---|
| `ink` | `#353738` | Main area background; text on cream; active nav item |
| `linen` | `#F5F2E8` | Sidebar background; text on ink; fourth pie slice |
| `green` | `#7FAE5B` | Primary button, genre bars, first pie slice |
| `honey` | `#E6B65E` | "Playing now" tag, second pie slice |
| `cinnamon` | `#BE6E46` | Third pie slice, keyboard focus ring |
| `green-faded` | `#CFD6C0` | Genre bars that are not selected while a filter is on |
| `linen-dark` | `#E6E1D1` | Inactive nav item |
| `on-accent` | `#1F2121` | Text on green (`#242525` on honey) |
| `muted-on-linen` | `#5D5F5C` | Secondary text on cream |
| `muted-on-ink` | `#C9C7BC` | Secondary text on dark |
| `border-linen` | `#C9C5B6` | Input borders (`#D6D2C3` for divider lines) |
| `border-ink` | `#56595A` | Divider lines on dark |

Do not use cream or white text on green or honey: the contrast is too low. Do not use the accent colours for text.

## Type

Archivo (Google Fonts, variable, with the width axis), falling back to `system-ui, sans-serif`.

Headings use weight 800, `font-stretch: 118%` and `letter-spacing: -0.01em`. Load the `wdth` axis, or headings will lose their wide shape.

| Style | Size / line height | Weight |
|---|---|---|
| Year heading (library) | 88px / 0.9 | 800 wide |
| Stats headline | 44px / 1.05 | 800 wide |
| Section heading, main area | 24px | 800 wide |
| Pie heading | 20px | 800 wide |
| Sidebar heading | 18px | 800 wide |
| Game title | 18px / 1.2 | 700 |
| Body | 16px / 1.5 | 400 |
| Game facts | 15px | 400 |
| Tag | 13px | 400 |

## Layout

- Two columns: a cream sidebar (about 300px, 28px padding) and a dark main area that fills the rest.
- Main area padding: 34px top, 56px bottom, `clamp(20px, 3.5vw, 48px)` at the sides.
- Below roughly 860px the sidebar stacks above the main area.
- Cover grid: `repeat(auto-fill, minmax(clamp(140px, 20%, 220px), 1fr))`, 38px row gap and 28px column gap. That gives four columns at 1360px, more on wider screens, and two on a phone.
- Corner radius: 8px on controls, 5px on tags, 3px on covers.
- Controls are at least 44px tall.

## Library page

**Sidebar, top to bottom:** logo with the account menu beside it, My games / Stats switch, search, "Filter by genre" chart, status and sort dropdowns, other years with their game counts, and a link to fill in hours and platforms while any are missing. The years end with "All years" and "By series".

On phones, everything below the search is behind a "Filters and years" button.

**Main area:** the year, a summary line ("20 games, 435 hours"), the Add game button, then the cover grid.

**Genre chart as filter.** Each genre is one full-width button holding its name, its count and a 9px bar. Bar length is the count divided by the largest count.

- Clicking a genre filters the grid. Clicking it again clears the filter.
- With a filter on, the selected bar stays green with a bold label, and the others turn `green-faded`.
- The summary line updates, for example "Shooter: 4 games, 41 hours".
- Counts do not change when a filter is on.
- Search and filters only cover the year shown. "All years" searches everything.
- Use real buttons with `aria-pressed`.

**Game entry.** A 3:4 cover with a soft shadow (`0 8px 18px rgba(0,0,0,.3)`), then the title, then "Platform, hours", then either a honey "Playing now" tag or "Finished 22 Nov". Text is left-aligned with no card or border around it. Long titles wrap and are not cut off.

**No results:** "No games match. Clear the search or choose another genre."

## Stats page

**Sidebar:** the same logo and switch, a year dropdown, and "Hours by genre" bars. These are for reading only, not filters.

**Main area:**

1. A headline written from the data: the genre with the most hours and its share of the total.
2. Three pie charts: games by genre, platform and length.
3. Your most played series: up to ten green bars, most games first, each with its name, games and hours.
4. Your five longest games: cover, hours, title.

**Pie rules**

- At most four slices, coloured in this order: green, honey, cinnamon, linen.
- With more than four categories, show the top three and combine the rest as "Everything else".
- Sort genre and platform from largest to smallest. Keep length in its natural order: under 10, 10 to 29, 30 to 49, 50 or more hours.
- Start at 12 o'clock and go clockwise, with a 2px `ink` gap between slices.
- Always list every slice below the pie with its colour square, name and count. Some of the colours look alike to colour-blind people, so the list is required.
- Show the name and count when hovering over a slice.

## Hours and platforms page

**Sidebar:** the same logo and switch, a dropdown for showing only games with missing details or every game, and a line of help.

**Main area:** how many games are filled in, then one row for each game: small cover, title and year, platform, hours, and whether it has saved. Rows have a `border-ink` line between them.

## Accessibility

- Keyboard focus: 3px solid cinnamon outline with a 3px offset. On the dark area, use honey instead so it is easier to see.
- Every cover needs alt text with the game's title.
- Give search and every dropdown a label.

## Not designed yet

Game details, the Add game form, account settings, loading and an empty library all work, but use Mantine's standard dialogs and controls in the colours above. They have no mockup.

Ask before inventing a look for these, or for new screens such as reviews, sharing and admin tools.

## Check after a change

- The library and stats pages still match the mockups at 1360px, apart from the additions above.
- Nothing scrolls sideways at 390px.
- Search and the genre filter work together.
- Every page can be used with only a keyboard.
