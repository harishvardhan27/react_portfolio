# Harish Vardhan - React Portfolio

My personal portfolio: projects, skills, internships, achievements and competitive programming stats that refresh automatically.

**Live site:** [portfolio-react-roan.vercel.app](https://portfolio-react-roan.vercel.app/)

## Features

- **Command bar:** press `Ctrl+K` (`Cmd+K` on Mac) or `/` to jump to any section, project, profile or action
- **Resume viewer:** preview the resume in the page or download it; phones open the PDF in a new tab
- **Coding stats:** LeetCode, Codeforces, CodeChef, GeeksforGeeks, HackerRank, CodeStudio and AtCoder
- **3D workshop:** an interactive Three.js scene in the footer that displays the projects as holograms
- **Neural network canvas:** an animated graph built from the skills list
- **Arc reactor theme:** a boot loader and a scroll progress meter
- **Share previews and SEO:** Open Graph, Twitter card and JSON-LD metadata
- **Responsive layout** with reduced-motion support

## Built With

- React 19 (Create React App)
- Three.js
- Plain CSS and Canvas 2D
- Font Awesome
- GitHub Actions for scheduled stats updates

## Quick Start

You need [Node.js](https://nodejs.org/) 20 (the version used in CI) and npm.

```bash
git clone https://github.com/harishvardhan27/react_portfolio.git
cd react_portfolio
npm install
npm start
```

Then open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Refreshes the coding stats, then starts the development server |
| `npm run build` | Refreshes the coding stats, then builds for production into `build/` |
| `npm run stats` | Refreshes `public/coding-stats.json` only |

## How the Coding Stats Work

`scripts/fetch-coding-stats.js` saves public profile data to `public/coding-stats.json`, which the site reads, so no backend is needed. If a fetch fails, the previous data is kept. Codeforces stats are also refreshed live in the browser.

The [Refresh coding stats](.github/workflows/refresh-coding-stats.yml) workflow runs the script twice a day (06:00 and 18:00 IST) and commits any changes to `main`. Run `git pull` before you start work to pick up those commits.

## Project Structure

```text
.github/workflows/   Scheduled stats refresh
public/              HTML template, resume, images and stats data
scripts/             Coding stats fetcher
src/App.js           Page layout and section order
src/App.css          Site styles
src/components/      Page sections and interactive features
```

To update content, edit the data at the top of the matching file in `src/components/`, such as `Projects.js` or `Achievements.js`. To update the resume, replace `public/resume.pdf`.

## Deployment

The site is hosted on [Vercel](https://vercel.com/). Import the repository with the Create React App preset (build command `npm run build`, output directory `build`) and it deploys on each push to `main`.

## Contact

- Email: [harishvardhanwd@gmail.com](mailto:harishvardhanwd@gmail.com)
- LinkedIn: [harishvardhan27](https://www.linkedin.com/in/harishvardhan27)
- GitHub: [harishvardhan27](https://github.com/harishvardhan27)

## License

This project is open source under the MIT License.
