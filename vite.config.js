import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// One self-contained index.html, so the same build works on Vercel and as a Claude artifact.
export default defineConfig({ plugins: [react(), viteSingleFile()] })
