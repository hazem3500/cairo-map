#!/usr/bin/env node
// A tiny static server for the demo: `npm run demo`, then open the address it prints. No dependencies.
import http from "node:http"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const port = Number(process.env.PORT) || 8080
const types = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".css": "text/css", ".bin": "application/octet-stream", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" }

http.createServer((req, res) => {
    const url = new URL(req.url, "http://x")
    if (url.pathname === "/") {
        res.writeHead(302, { location: "/demo/" })
        return res.end()
    }
    let file = path.normalize(path.join(root, decodeURIComponent(url.pathname)))
    if (!file.startsWith(root)) return res.writeHead(403).end()
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html")
    fs.readFile(file, (err, body) => {
        if (err) return res.writeHead(404).end("not found")
        res.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream", "cache-control": "no-cache" })
        res.end(body)
    })
}).on("error", err => {
    if (err.code !== "EADDRINUSE") throw err
    console.error(`Port ${port} is already in use. Try another: PORT=${port + 1} npm run demo`)
    process.exit(1)
}).listen(port, "0.0.0.0", () => console.log(`Cairo demo: http://localhost:${port}/demo/`))
