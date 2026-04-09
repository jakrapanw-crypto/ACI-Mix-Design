# ACI 211.1 Concrete Mix Designer

Professional concrete mix design tool following ACI 211.1 standards for civil engineering students and professionals.

## 🚀 Deployment to Netlify

To deploy this project to Netlify via GitHub, follow these steps:

1.  **Push to GitHub:**
    *   Initialize a git repository: `git init`
    *   Add files: `git add .`
    *   Commit: `git commit -m "Initial commit"`
    *   Create a new repo on GitHub and push:
        ```bash
        git remote add origin <your-github-repo-url>
        git branch -M main
        git push -u origin main
        ```

2.  **Connect to Netlify:**
    *   Log in to [Netlify](https://www.netlify.com/).
    *   Click **"Add new site"** > **"Import an existing project"**.
    *   Select **GitHub** and authorize.
    *   Choose this repository.
    *   **⚠️ สำคัญ:** โปรเจกต์นี้ใช้ **Vite** ไม่ใช่ Next.js ดังนั้นห้ามเปลี่ยนค่าใน `netlify.toml` เป็น `.next` หรือใช้ Plugin ของ Next.js
    *   Netlify จะตรวจจับค่าจาก `netlify.toml` ที่เตรียมไว้ให้โดยอัตโนมัติ:
        *   **Build command:** `npm run build`
        *   **Publish directory:** `dist`
    *   Click **"Deploy site"**.

3.  **Environment Variables (Optional):**
    *   If you add AI features using Gemini, go to **Site settings** > **Environment variables** in Netlify.
    *   Add `GEMINI_API_KEY` with your API key.

## 🛠 Tech Stack

- React 19
- Vite
- Tailwind CSS 4
- Lucide React (Icons)
- Framer Motion (Animations)
- shadcn/ui (Components)
