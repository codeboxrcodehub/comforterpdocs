
import { serverQueryContent } from '#content/server'

const SITE_URL = 'https://docs.comforterp.com'

function cleanText(value: unknown): string {
    return String(value ?? '')
        .replace(/\s+/g, ' ')
        .trim()
}

export default defineEventHandler(async (event) => {
    const documents = await serverQueryContent(event).find()

    const pages = documents
        .filter((doc: any) => {
            return doc._path
                && doc._path !== '/'
                && doc.navigation !== false
        })
        .map((doc: any) => ({
            title: cleanText(doc.title) || doc._path,
            description: cleanText(doc.description),
            url: `${SITE_URL}${doc._path}`,
        }))
        .sort((a, b) => a.url.localeCompare(b.url))

    const lines = [
        '# ComfortERP Documentation',
        '',
        '> Official documentation for ComfortERP products, features, installation, configuration, and usage.',
        '',
        '## Documentation',
        '',
        ...pages.map((page) =>
            `- [${page.title}](${page.url})${page.description ? `: ${page.description}` : ''}`
        ),
        '',
        '## Full Documentation',
        '',
        '- [Complete Documentation](https://docs.comforterp.com/llms-full.txt): Full documentation content in a single text file.',
        '',
        '## Official Website',
        '',
        '- [ComfortERP](https://comforterp.com/)',
        '- [Codeboxr](https://codeboxr.com/)',
        '',
    ]

    setHeader(event, 'content-type', 'text/plain; charset=utf-8')

    return lines.join('\n')
})
