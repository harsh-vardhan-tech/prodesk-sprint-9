# Cine-Stream Next.js 15 Upgrade

this is my sprint 9 track a frontend project for prodesk it internship where i upgraded my sprint 8 cine-stream react app into nextjs 15 app router with server side rendering and seo metadata

## live demo

live url: https://prodesk-sprint-9-jade.vercel.app
github repo: https://github.com/harsh-vardhan-tech/prodesk-sprint-9

## what this project does

when you open the home page nextjs fetches popular movies directly on the server before sending the html to the browser so search engines can read it easily you can search movies with debounce filter by mood save favorites in localstorage scroll down to load more movies and click any movie card to open its own dynamic server rendered page with custom title and description tags

## what i used

nextjs 15 with app router
react 19
tailwind css
lucide react icons
tmdb api with fallback movies data

## features

server side rendering on home page and movie page without useeffect on first load
file based routing for home movie favorites and dynamic movie id page
client components separated with use client only for search favorites modal and mood matcher
dynamic seo title and meta description using generatemetadata on movie id page
nextjs image component with remote domain setup in next config js
favorites list saved in browser localstorage

## project files

app layout js has the main layout with navbar footer and context provider
app page js fetches popular movies on the server for the home page
app movie page js shows popular movies on the movie route
app movie id page js fetches one movie on the server and sets dynamic seo metadata
app favorites page js shows saved favorite movies
components folder has navbar movie card movie grid movie explorer movie poster favorite button and mood matcher modal
context app context js manages favorites search query and mood modal state
lib tmdb js handles movie fetching search and mood matching
next config js allows image domains for next image
Prompts md has the prompts i used
README md is this file

## how to run

1. install packages

```bash
npm install
```

2. optional env file create `.env.local` if you want to add api keys

```env
NEXT_PUBLIC_TMDB_API_KEY=your_tmdb_key
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_key
```

if you do not add keys the built in movie list still works

3. run dev server

```bash
npm run dev
```

open `http://localhost:3000` in your browser

4. production build

```bash
npm run build
npm start
```
